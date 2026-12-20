import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIES, verifySessionToken } from "@/lib/auth/session";

/**
 * First line of protection for the private world and the admin dashboard.
 * Every protected page and action ALSO checks the session on the server
 * (see src/lib/auth/guards.ts), so this is never the only gate.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPrivateChapter = pathname.startsWith("/private/");
  const isPrivateApi = pathname.startsWith("/api/private/");
  const isAdminArea = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdminLogin = pathname === "/admin/login";
  const isAdminApi = pathname.startsWith("/api/admin/");

  let response: NextResponse | null = null;

  if (isPrivateChapter || isPrivateApi) {
    const ok =
      (await verifySessionToken(request.cookies.get(SESSION_COOKIES.private)?.value, "private")) ||
      // The admin may preview private media while managing it.
      (isPrivateApi &&
        (await verifySessionToken(request.cookies.get(SESSION_COOKIES.admin)?.value, "admin")));
    if (!ok) {
      response = isPrivateApi
        ? NextResponse.json({ error: "Not found" }, { status: 404 })
        : NextResponse.redirect(new URL("/private", request.url));
    }
  } else if ((isAdminArea && !isAdminLogin) || isAdminApi) {
    const ok = await verifySessionToken(
      request.cookies.get(SESSION_COOKIES.admin)?.value,
      "admin",
    );
    if (!ok) {
      response = isAdminApi
        ? NextResponse.json({ error: "Not found" }, { status: 404 })
        : NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  response ??= NextResponse.next();
  // Private and admin areas must never be indexed or cached by shared caches.
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/private", "/private/:path*", "/admin", "/admin/:path*", "/api/private/:path*", "/api/admin/:path*"],
};
