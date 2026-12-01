import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(request) {
    const { pathname } = request.nextUrl;
    const role = request.nextauth.token?.role;

    if (pathname.startsWith("/admin") && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/compte", request.url));
    }

    return NextResponse.next();
  },
  { callbacks: { authorized: ({ token }) => Boolean(token) } },
);

export const config = {
  matcher: ["/compte/:path*", "/admin/:path*"],
};
