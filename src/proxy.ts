import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionCookieValue } from "@/lib/auth/core";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const user = await verifySessionCookieValue(request.cookies.get(SESSION_COOKIE)?.value);

  if (!user) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "No autorizado. Inicia sesion." }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (pathname === "/") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!login|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
