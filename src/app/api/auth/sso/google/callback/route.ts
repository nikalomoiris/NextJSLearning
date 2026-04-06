import { cookies } from "next/headers";
import {
  createSessionToken,
  findOrCreateSsoUser,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth";
import {
  buildGoogleCallbackUrl,
  getGoogleSsoConfig,
  normalizeInternalRedirectPath,
  SSO_REDIRECT_COOKIE_NAME,
  SSO_STATE_COOKIE_NAME,
} from "@/lib/sso-google";

type GoogleTokenResponse = {
  access_token?: string;
  error?: string;
  error_description?: string;
};

type GoogleUserInfoResponse = {
  email?: string;
  email_verified?: boolean;
};

function buildAuthErrorRedirect(origin: string, message: string) {
  const errorUrl = new URL("/auth", origin);
  errorUrl.searchParams.set("sso_error", message);
  return errorUrl.toString();
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const origin = requestUrl.origin;
  const providerError = requestUrl.searchParams.get("error");

  const cookieStore = await cookies();

  if (providerError) {
    const description = requestUrl.searchParams.get("error_description") ?? providerError;
    cookieStore.delete(SSO_STATE_COOKIE_NAME);
    cookieStore.delete(SSO_REDIRECT_COOKIE_NAME);
    return Response.redirect(buildAuthErrorRedirect(origin, description), 302);
  }

  const expectedState = cookieStore.get(SSO_STATE_COOKIE_NAME)?.value;
  const receivedState = requestUrl.searchParams.get("state");
  const code = requestUrl.searchParams.get("code");

  if (!expectedState || !receivedState || expectedState !== receivedState) {
    cookieStore.delete(SSO_STATE_COOKIE_NAME);
    cookieStore.delete(SSO_REDIRECT_COOKIE_NAME);
    return Response.redirect(buildAuthErrorRedirect(origin, "Invalid SSO state. Try logging in again."), 302);
  }

  if (!code) {
    cookieStore.delete(SSO_STATE_COOKIE_NAME);
    cookieStore.delete(SSO_REDIRECT_COOKIE_NAME);
    return Response.redirect(buildAuthErrorRedirect(origin, "Missing OAuth code from provider."), 302);
  }

  const configuredRedirectPath = normalizeInternalRedirectPath(cookieStore.get(SSO_REDIRECT_COOKIE_NAME)?.value);

  let clientId = "";
  let clientSecret = "";
  try {
    const config = getGoogleSsoConfig();
    clientId = config.clientId;
    clientSecret = config.clientSecret;
  } catch {
    cookieStore.delete(SSO_STATE_COOKIE_NAME);
    cookieStore.delete(SSO_REDIRECT_COOKIE_NAME);
    return Response.redirect(buildAuthErrorRedirect(origin, "Google SSO is not configured."), 302);
  }

  const tokenBody = new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: buildGoogleCallbackUrl(origin),
    grant_type: "authorization_code",
  });

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: tokenBody,
    cache: "no-store",
  });

  const tokenPayload = (await tokenResponse.json()) as GoogleTokenResponse;
  if (!tokenResponse.ok || !tokenPayload.access_token) {
    cookieStore.delete(SSO_STATE_COOKIE_NAME);
    cookieStore.delete(SSO_REDIRECT_COOKIE_NAME);
    const reason = tokenPayload.error_description ?? tokenPayload.error ?? "Token exchange failed.";
    return Response.redirect(buildAuthErrorRedirect(origin, reason), 302);
  }

  const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    method: "GET",
    headers: { Authorization: `Bearer ${tokenPayload.access_token}` },
    cache: "no-store",
  });

  const profile = (await profileResponse.json()) as GoogleUserInfoResponse;

  if (!profileResponse.ok || !profile.email) {
    cookieStore.delete(SSO_STATE_COOKIE_NAME);
    cookieStore.delete(SSO_REDIRECT_COOKIE_NAME);
    return Response.redirect(buildAuthErrorRedirect(origin, "Unable to fetch user profile from Google."), 302);
  }

  if (profile.email_verified === false) {
    cookieStore.delete(SSO_STATE_COOKIE_NAME);
    cookieStore.delete(SSO_REDIRECT_COOKIE_NAME);
    return Response.redirect(buildAuthErrorRedirect(origin, "Google account email is not verified."), 302);
  }

  const user = await findOrCreateSsoUser(profile.email);
  const sessionToken = await createSessionToken(user.id);

  cookieStore.set(SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });
  cookieStore.delete(SSO_STATE_COOKIE_NAME);
  cookieStore.delete(SSO_REDIRECT_COOKIE_NAME);

  if (configuredRedirectPath !== "/auth") {
    return Response.redirect(`${origin}${configuredRedirectPath}`, 302);
  }

  return Response.redirect(`${origin}/auth?sso=success`, 302);
}
