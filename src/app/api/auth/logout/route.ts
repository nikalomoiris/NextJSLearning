import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "@/lib/auth";

export async function POST() {
  // Logout order:
  // 1) Read cookie store -> 2) delete session cookie -> 3) return logged-out state.
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);

  return Response.json({
    authenticated: false,
    user: null,
    message: "Session cookie cleared.",
  });
}
