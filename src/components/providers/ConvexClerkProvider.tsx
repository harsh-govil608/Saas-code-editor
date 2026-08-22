"use client";
import { ClerkProvider, useAuth } from "@clerk/nextjs";
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";


// Fall back to a placeholder so module evaluation never throws when
// NEXT_PUBLIC_CONVEX_URL is unset at build time — Next.js still renders this
// client component server-side during prerender/dynamic-bailout checks for
// every page, so a missing env var here fails the entire build (see the
// same reasoning in the Razorpay checkout/webhook routes). The real URL must be set at runtime
// for the app to actually connect to Convex.
const convex = new ConvexReactClient(
  process.env.NEXT_PUBLIC_CONVEX_URL || "https://placeholder.convex.cloud"
);
function ConvexClerkProvider({children}:{children:React.ReactNode}){
    return(
    <ClerkProvider publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}>
      <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
        {children}
      </ConvexProviderWithClerk>
    </ClerkProvider>
    );
}
export default ConvexClerkProvider;