import { cookies } from "next/headers";
import {
  authenticateCredentials,
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth";

type LoginBody = {
  username?: string;
  password?: string;
};

export async function POST(request: Request) {
  // Login request order:
  // 1) Parse credentials -> 2) validate -> 3) create token -> 4) set cookie -> 5) return JSON.
  const body = (await request.json()) as LoginBody;
  const username = body.username?.trim() ?? "";
  const password = body.password ?? "";

  const user = await authenticateCredentials(username, password);
  if (!user) {
    return Response.json(
      {
        error: "Invalid username or password.",
        hint: "Try username: student and password: student-demo unless AUTH_DEMO_PASSWORD is configured.",
      },
      { status: 401 },
    );
  }

  const token = await createSessionToken(user.id);
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    // httpOnly keeps the cookie inaccessible from browser JavaScript.
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });

  return Response.json({
    authenticated: true,
    user: { username: user.username },
    message: "Logged in. Server session created and session cookie set.",
  });
}
