import { auth } from "@/lib/auth";

export default auth((req) => {
  // Admin routes require authentication
  if (req.nextUrl.pathname.startsWith("/admin")) {
    if (!req.auth) {
      return Response.redirect(new URL("/sign-in", req.url));
    }
  }
});

export const config = {
  // Match all paths except for static files and images
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
