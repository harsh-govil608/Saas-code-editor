import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher([
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/webhooks(.*)',
  '/api/razorpay/webhook',   // Razorpay posts here with its own signature; must NOT be Clerk-gated
  '/api/health',
]);

// Development mode - skip authentication if needed
const isDevelopment = process.env.NODE_ENV === 'development';
const SKIP_AUTH = process.env.SKIP_AUTH === 'true';

export default clerkMiddleware(async (auth, req) => {
  // Skip authentication in development if SKIP_AUTH is set
  if (isDevelopment && SKIP_AUTH) {
    console.log('⚠️ Development mode: Authentication skipped');
    return;
  }
  
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    '/((?!.*\\..*|_next).*)',
    '/',
    '/(api|trpc)(.*)',
  ],
};
