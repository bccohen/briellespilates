import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Gates /manage/[token]/dashboard behind both the secret link token and an
// admin session cookie. The pages underneath re-check both themselves too —
// this is defense in depth, not the only line of defense.
export function proxy(request: NextRequest) {
  const match = request.nextUrl.pathname.match(/^\/manage\/([^/]+)\/dashboard/);
  if (!match) return NextResponse.next();

  const token = match[1];
  if (token !== process.env.ADMIN_LINK_TOKEN) {
    // Rewrite to a route that doesn't exist so Next.js renders the normal
    // 404 page (not-found.tsx) instead of revealing anything about /manage.
    return NextResponse.rewrite(new URL("/__no-such-route", request.url));
  }

  const hasSession = request.cookies.has("brielle_admin_session");
  if (!hasSession) {
    return NextResponse.redirect(new URL(`/manage/${token}`, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/manage/:path*",
};
