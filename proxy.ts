import { NextResponse } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import {
  OWNER_SESSION_COOKIE,
  verifyOwnerSessionToken,
} from "@/lib/owner-session";

const isPublicRoute = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/login(.*)",
  "/demo(.*)",
  "/api/auth/owner-login",
  "/api/auth/owner-logout",
]);

const isAuthScreen = createRouteMatcher(["/sign-in(.*)", "/login(.*)"]);

export default clerkMiddleware(async (auth, request) => {
  const ownerCookie = request.cookies.get(OWNER_SESSION_COOKIE)?.value;
  const ownerSession = await verifyOwnerSessionToken(ownerCookie);

  // If Mas Syarif is already logged in (90-day persistent cookie), opening /sign-in goes straight to Dashboard!
  if (ownerSession && isAuthScreen(request)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Allow all routes cleanly when authenticated via persistent Owner cookie
  if (ownerSession) {
    return NextResponse.next();
  }

  if (isPublicRoute(request)) {
    return NextResponse.next();
  }

  // Otherwise fall back to Clerk session (for employees logged in via Gmail / Google OAuth)
  const { userId } = await auth();
  if (userId) {
    return NextResponse.next();
  }

  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Silakan login terlebih dahulu." },
      { status: 401 }
    );
  }

  return NextResponse.redirect(new URL("/sign-in", request.url));
});

export const config = {
  matcher: [
    // Skip Next.js internals & static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
