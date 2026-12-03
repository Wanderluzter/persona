export { default } from "next-auth/middleware";

// Everything under /admin requires a valid session, except the login page
// itself. NextAuth's middleware redirects unauthenticated visitors to
// /admin/login automatically (configured in src/lib/auth.ts `pages.signIn`).
export const config = {
  matcher: ["/admin/((?!login).*)"]
};
