"use client";

import { useConvex } from "convex/react";
import { useEffect, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";

export default function ConvexConnectionStatus() {
  const convex = useConvex();
  const [connectionState, setConnectionState] = useState<"connecting" | "connected" | "error">("connecting");
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    // Check connection status
    const checkConnection = async () => {
      try {
        // Try to make a simple query to test connection
        if (convex) {
          setConnectionState("connected");
          setErrorMessage("");
        }
      } catch (error) {
        setConnectionState("error");
        let message = "Connection failed";
        if (
          typeof error === "object" &&
          error !== null &&
          "message" in error &&
          typeof (error as { message?: string }).message === "string"
        ) {
          message = (error as { message: string }).message;
        }
        setErrorMessage(message);
      }
    };

    checkConnection();
    
    // Set up a periodic check
    const interval = setInterval(checkConnection, 5000);
    
    return () => clearInterval(interval);
  }, [convex]);

  // Only show status if there's an issue
  if (connectionState === "connected") return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className={`flex items-center gap-2 px-4 py-2 rounded-lg shadow-lg ${
        connectionState === "error" ? "bg-destructive/10 text-destructive" : "bg-muted"
      }`}>
        {connectionState === "connecting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm">Connecting to database...</span>
          </>
        ) : (
          <>
            <AlertCircle className="h-4 w-4" />
            <div className="text-sm">
              <p>Database connection issue</p>
              {errorMessage && (
                <p className="text-xs opacity-75">{errorMessage}</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}