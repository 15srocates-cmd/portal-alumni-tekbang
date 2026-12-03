import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, decryptSession } from "@/lib/session-core";

const STAFF_ROLES = ["ADMIN", "PENGURUS"];

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await decryptSession(token);

  const isPortalRoute = pathname === "/portal" || pathname.startsWith("/portal/");
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAuthPage = pathname === "/login" || pathname === "/register";

  if ((isPortalRoute || isAdminRoute) && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (isAdminRoute && session && !STAFF_ROLES.includes(session.role)) {
    return NextResponse.redirect(new URL("/portal", request.url));
  }

  if (isAuthPage && session) {
    const destination = STAFF_ROLES.includes(session.role) ? "/admin" : "/portal";
    return NextResponse.redirect(new URL(destination, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};