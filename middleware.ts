export { auth as middleware } from "@/auth"

export const config = {
  matcher: [
    "/dashboard/:path*",   // protect everything under /dashboard
    "/admin/:path*",
    "/profile/:path*",
    "/resident/:path*",
    "/area/:path*",
    "/teacher/:path*",
  ],
}