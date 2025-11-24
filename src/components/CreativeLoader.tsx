"use client";

export default function CreativeLoader() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="relative">
        {/* Code Editor Loader */}
        <div className="relative w-64 h-40 bg-card rounded-lg shadow-2xl border overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-8 bg-muted/50 border-b flex items-center px-2 gap-1">
            <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
            <div className="w-3 h-3 rounded-full bg-yellow-500 animate-pulse delay-75" />
            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse delay-150" />
          </div>
          
          <div className="pt-10 px-4 space-y-2">
            <div className="flex gap-2">
              <div className="h-2 bg-purple-500/50 rounded animate-pulse" style={{ width: "40px" }} />
              <div className="h-2 bg-blue-500/50 rounded animate-pulse delay-75" style={{ width: "60px" }} />
            </div>
            <div className="flex gap-2 ml-4">
              <div className="h-2 bg-emerald-500/50 rounded animate-pulse delay-150" style={{ width: "80px" }} />
              <div className="h-2 bg-yellow-500/50 rounded animate-pulse delay-200" style={{ width: "40px" }} />
            </div>
            <div className="flex gap-2">
              <div className="h-2 bg-pink-500/50 rounded animate-pulse delay-300" style={{ width: "50px" }} />
              <div className="h-2 bg-indigo-500/50 rounded animate-pulse delay-400" style={{ width: "70px" }} />
            </div>
          </div>
          
          {/* Scanning Line */}
          <div className="absolute top-8 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent animate-scan" />
        </div>
        
        {/* Loading Text */}
        <div className="mt-8 text-center">
          <p className="text-lg font-semibold bg-gradient-to-r from-purple-600 via-blue-600 to-emerald-600 bg-clip-text text-transparent animate-gradient">
            Initializing Code Editor
          </p>
          <div className="flex items-center justify-center gap-1 mt-2">
            <span className="text-sm text-muted-foreground">Loading</span>
            <span className="flex gap-1">
              <span className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </span>
          </div>
        </div>
      </div>
      
      <style jsx>{`
        @keyframes scan {
          0% { transform: translateY(0); }
          100% { transform: translateY(120px); }
        }
        
        .animate-scan {
          animation: scan 2s ease-in-out infinite;
        }
        
        .delay-75 {
          animation-delay: 75ms;
        }
        
        .delay-150 {
          animation-delay: 150ms;
        }
        
        .delay-200 {
          animation-delay: 200ms;
        }
        
        .delay-300 {
          animation-delay: 300ms;
        }
        
        .delay-400 {
          animation-delay: 400ms;
        }
      `}</style>
    </div>
  );
}