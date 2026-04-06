import { cookies } from "next/headers";
import { revokeSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";

export async function POST() {
  // Logout order:
  // 1) Read cookie store -> 2) revoke server session -> 3) delete session cookie -> 4) return logged-out state.
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  await revokeSessionToken(token);
  cookieStore.delete(SESSION_COOKIE_NAME);

  return Response.json({
    authenticated: false,
    user: null,
    message: "Session revoked and cookie cleared.",
  });
}
