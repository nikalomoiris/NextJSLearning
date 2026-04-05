import { cookies } from "next/headers";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth";

type LoginBody = {
  username?: string;
  password?: string;
};

const DEMO_USERNAME = "student";
const DEMO_PASSWORD = "password123";

export async function POST(request: Request) {
  // Login request order:
  // 1) Parse credentials -> 2) validate -> 3) create token -> 4) set cookie -> 5) return JSON.
  const body = (await request.json()) as LoginBody;
  const username = body.username?.trim() ?? "";
  const password = body.password ?? "";

  if (username !== DEMO_USERNAME || password !== DEMO_PASSWORD) {
    return Response.json(
      {
        error: "Invalid credentials for this demo.",
        hint: "Use username: student and password: password123",
      },
      { status: 401 },
    );
  }

  const token = await createSessionToken(username);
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
    user: { username },
    message: "Logged in. Session cookie set on the server.",
  });
}
