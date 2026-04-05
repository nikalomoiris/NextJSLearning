import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

export async function GET() {
  // Session check order:
  // 1) Read cookie -> 2) verify token -> 3) report authenticated true/false.
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const user = await verifySessionToken(token);

  if (!user) {
    return Response.json({ authenticated: false, user: null });
  }

  return Response.json({ authenticated: true, user });
}
