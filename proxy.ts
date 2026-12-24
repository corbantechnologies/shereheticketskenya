// proxy.ts
import { withAuth } from "next-auth/middleware";

// Signed-in users only. /admin also needs a Sherehe staff account. The API checks
// permissions again on every request; this just keeps others out of the admin UI.
const handler = withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      if (!token) return false;
      if (req.nextUrl.pathname.startsWith("/admin")) {
        return Boolean(token.is_staff || token.is_superuser);
      }
      return true;
    },
  },
});

export const proxy = handler;
export default handler;

export const config = {
  matcher: ["/admin/:path*", "/organizer/:path*", "/company/:path*"],
};
