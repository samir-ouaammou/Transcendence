import { NextRequest, NextResponse } from "next/server";

const publicRoutes = [
  "/",
  "/login",
  "/register",
  "/complete-account",
  "/forgot-password",
  "/reset-password",
  "/verify",
  "/login/2fa",
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const jwtToken = request.cookies.get("jwtToken")?.value;
  const tmpToken = request.cookies.get("tmpToken")?.value;

  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico"
  )
    return NextResponse.next();

  if (tmpToken && !jwtToken && pathname !== "/complete-account")
    return NextResponse.redirect(new URL("/complete-account", request.url));

  if (jwtToken && publicRoutes.includes(pathname))
    return NextResponse.redirect(new URL("/", request.url));

  if (!jwtToken && !publicRoutes.includes(pathname))
    return NextResponse.redirect(new URL("/login", request.url));

  return NextResponse.next();
}

export const config = {
  matcher: ["/:path*"],
};
