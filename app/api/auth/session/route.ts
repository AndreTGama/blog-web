import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "@/lib/auth/session-config";

export async function GET() {
  const cookieStore = await cookies();
  return Response.json(
    { authenticated: cookieStore.has(SESSION_COOKIE_NAME) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
