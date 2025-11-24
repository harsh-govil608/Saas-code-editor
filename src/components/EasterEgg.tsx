"use client";

import { useEffect, useState } from "react";
import { SparklesIcon, RocketIcon, HeartIcon, StarIcon, ZapIcon } from "lucide-react";

const KONAMI_CODE = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

export default function EasterEgg() {
  const [sequence, setSequence] = useState<string[]>([]);
  const [activated, setActivated] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      const newSequence = [...sequence, e.key].slice(-KONAMI_CODE.length);
      setSequence(newSequence);

      if (JSON.stringify(newSequence) === JSON.stringify(KONAMI_CODE)) {
        activateEasterEgg();
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sequence]);

  const activateEasterEgg = () => {
    if (activated) return;
    
    setActivated(true);
    setShowCelebration(true);
    
    // Play sound effect (optional)
    const audio = new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSl7yuDqi0UMGmm+zpy1Uw8HQ5va6K");
    audio.volume = 0.3;
    audio.play().catch(() => {});

    // Reset after animation
    setTimeout(() => {
      setShowCelebration(false);
    }, 5000);
  };

  if (!showCelebration) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {/* Confetti Animation */}
      <div className="absolute inset-0">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-fall"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${3 + Math.random() * 2}s`,
            }}
          >
            {i % 5 === 0 && <SparklesIcon className="w-6 h-6 text-purple-500" />}
            {i % 5 === 1 && <RocketIcon className="w-6 h-6 text-blue-500" />}
            {i % 5 === 2 && <HeartIcon className="w-6 h-6 text-pink-500" />}
            {i % 5 === 3 && <StarIcon className="w-6 h-6 text-yellow-500" />}
            {i % 5 === 4 && <ZapIcon className="w-6 h-6 text-emerald-500" />}
          </div>
        ))}
      </div>

      {/* Secret Message */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto">
        <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-emerald-600 p-1 rounded-2xl animate-bounce-in">
          <div className="bg-background rounded-2xl p-8 text-center">
            <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-purple-600 via-blue-600 to-emerald-600 bg-clip-text text-transparent animate-gradient">
              🎉 Konami Code Activated! 🎉
            </h2>
            <p className="text-lg text-muted-foreground mb-4">
              You&apos;ve discovered the secret! You&apos;re a true developer! 🚀
            </p>
            <div className="flex justify-center gap-2">
              <span className="px-3 py-1 bg-purple-500/20 text-purple-500 rounded-full text-sm">↑↑↓↓←→←→BA</span>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Achievement Unlocked: Code Master 🏆
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fall {
          0% {
            transform: translateY(-100vh) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
        
        .animate-fall {
          animation: fall linear;
        }
      `}</style>
    </div>
  );
}