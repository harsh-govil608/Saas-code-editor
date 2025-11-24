"use client";

import { AlertTriangle } from "lucide-react";

export default function DevelopmentBanner() {
  // Only show in development and when using test keys
  const isDevMode = process.env.NODE_ENV === "development";
  const hasTestKeys = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.startsWith("pk_test_");

  if (!isDevMode || !hasTestKeys) return null;

  return (
    <div className="bg-yellow-50 dark:bg-yellow-950 border-b border-yellow-200 dark:border-yellow-800">
      <div className="container mx-auto px-4 py-2">
        <div className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" />
          <span className="text-sm">
            <strong>Development Mode:</strong> Using test keys with usage limits. 
            Switch to production keys before deploying.
          </span>
        </div>
      </div>
    </div>
  );
}
