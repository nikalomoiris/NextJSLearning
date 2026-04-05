import "server-only";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

export async function getCurrentUserFromRequest() {
  // Server pages and route handlers both use this as the first auth gate:
  // read cookie -> verify token -> return user or null.
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
