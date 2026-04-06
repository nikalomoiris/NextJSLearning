import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

export async function GET() {
  // Protected endpoint order:
  // 1) Read cookie -> 2) verify session -> 3) return 401 or protected payload.
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const user = await verifySessionToken(token);

  if (!user) {
    return Response.json(
      {
        error: "Unauthorized",
        message: "Log in first. This endpoint checks your signed session cookie.",
      },
      { status: 401 },
    );
  }

  return Response.json({
    message: `Welcome ${user.username}. You can now access protected data.`,
    protectedData: [
      "Session cookies should be httpOnly so JavaScript cannot read them.",
      "Every protected endpoint should verify auth on the server.",
      "This demo stores sessions in SQLite so they can be revoked server-side.",
    ],
  });
}
