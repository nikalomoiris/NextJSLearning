import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import {
  buildGoogleCallbackUrl,
  getGoogleSsoConfig,
  normalizeInternalRedirectPath,
  SSO_COOKIE_MAX_AGE_SECONDS,
  SSO_REDIRECT_COOKIE_NAME,
  SSO_STATE_COOKIE_NAME,
} from "@/lib/sso-google";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const origin = requestUrl.origin;
  const redirectPath = normalizeInternalRedirectPath(requestUrl.searchParams.get("redirect"));

  let clientId = "";
  try {
    clientId = getGoogleSsoConfig().clientId;
  } catch {
    return Response.redirect(`${origin}/auth?sso_error=Google%20SSO%20is%20not%20configured.`, 302);
  }

  const state = randomBytes(24).toString("hex");
  const callbackUrl = buildGoogleCallbackUrl(origin);

  const authorizeUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authorizeUrl.searchParams.set("client_id", clientId);
  authorizeUrl.searchParams.set("redirect_uri", callbackUrl);
  authorizeUrl.searchParams.set("response_type", "code");
  authorizeUrl.searchParams.set("scope", "openid email profile");
  authorizeUrl.searchParams.set("state", state);
  authorizeUrl.searchParams.set("prompt", "select_account");

  const cookieStore = await cookies();
  cookieStore.set(SSO_STATE_COOKIE_NAME, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SSO_COOKIE_MAX_AGE_SECONDS,
    path: "/",
  });
  cookieStore.set(SSO_REDIRECT_COOKIE_NAME, redirectPath, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SSO_COOKIE_MAX_AGE_SECONDS,
    path: "/",
  });

  return Response.redirect(authorizeUrl.toString(), 302);
}
