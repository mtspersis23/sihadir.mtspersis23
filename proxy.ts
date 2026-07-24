import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify, type JWTPayload } from "jose";

const JWT_SECRET = process.env.JWT_SECRET || "sihadir-super-secret-key-123!";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Get token from cookies
  const token = request.cookies.get("token")?.value;

  // 2. Define protected paths
  const isProtectedPath =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/students") ||
    pathname.startsWith("/teachers") ||
    pathname.startsWith("/classes") ||
    pathname.startsWith("/attendance") ||
    pathname.startsWith("/reports");

  const isLoginPath = pathname === "/login";

  // 3. Verify JWT
  let payload: (JWTPayload & { role?: string }) | null = null;
  if (token) {
    try {
      const secretKey = new TextEncoder().encode(JWT_SECRET);
      const { payload: verifiedPayload } = await jwtVerify(token, secretKey);
      payload = verifiedPayload as JWTPayload & { role?: string };
    } catch (err) {
      console.error("JWT verification failed in middleware:", err);
    }
  }

  // 4. Redirect rules
  if (isProtectedPath) {
    if (!payload) {
      // Not logged in -> redirect to login
      const response = NextResponse.redirect(new URL("/login", request.url));
      response.cookies.delete("token");
      return response;
    }

    // Role-Based Access Control (RBAC)
    const { role } = payload;

    // Teachers can only access Dashboard, Attendance, and Reports
    if (role === "TEACHER") {
      const isRestrictedPath =
        pathname.startsWith("/teachers") ||
        pathname.startsWith("/classes") ||
        pathname.startsWith("/students");

      if (isRestrictedPath) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
    }
  }

  if (isLoginPath && payload) {
    // Already logged in -> redirect to dashboard
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/students/:path*",
    "/teachers/:path*",
    "/classes/:path*",
    "/attendance/:path*",
    "/reports/:path*",
    "/login",
  ],
};
