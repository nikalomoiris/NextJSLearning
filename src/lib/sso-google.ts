import "server-only";

export const SSO_STATE_COOKIE_NAME = "learning_lab_sso_state";
export const SSO_REDIRECT_COOKIE_NAME = "learning_lab_sso_redirect";
export const SSO_COOKIE_MAX_AGE_SECONDS = 60 * 10;

type GoogleSsoConfig = {
  clientId: string;
  clientSecret: string;
};

export function getGoogleSsoConfig(): GoogleSsoConfig {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() ?? "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "";

  if (!clientId || !clientSecret) {
    throw new Error("Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET.");
  }

  return { clientId, clientSecret };
}

export function buildGoogleCallbackUrl(origin: string) {
  return `${origin}/api/auth/sso/google/callback`;
}

export function normalizeInternalRedirectPath(pathname: string | null | undefined) {
  if (!pathname) {
    return "/auth";
  }

  if (!pathname.startsWith("/") || pathname.startsWith("//")) {
    return "/auth";
  }

  return pathname;
}
