import { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { playStart, isMuted, setMuted } from '@/hooks/useSound';

interface StartScreenProps {
  onStart: () => void;
}

export default function StartScreen({ onStart }: StartScreenProps) {
  const [muted, setMutedState] = useState(isMuted());

  const handleStart = () => {
    playStart();
    onStart();
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-gradient-to-b from-blue-500 via-purple-500 to-orange-400 px-6 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-10 left-8 text-5xl animate-bounce">🚀</div>
      <div className="absolute top-20 right-10 text-4xl animate-pulse">⭐</div>
      <div className="absolute bottom-20 left-12 text-4xl animate-bounce" style={{ animationDelay: '0.3s' }}>📚</div>
      <div className="absolute bottom-32 right-8 text-5xl animate-pulse" style={{ animationDelay: '0.5s' }}>🎯</div>
      <div className="absolute top-1/3 left-4 w-20 h-20 rounded-full bg-white/10" />
      <div className="absolute bottom-1/4 right-6 w-24 h-24 rounded-full bg-white/10" />

      <div className="animate-bounce-in text-center">
        <h1 className="text-5xl font-bold text-foreground text-game-shadow-lg mb-2">
          ⚔️ Math Battle
        </h1>
        <h2 className="text-4xl font-bold text-game-yellow text-game-shadow-lg mb-6">
          ✖️ Multiplication
        </h2>

        <p className="text-foreground/90 text-lg mb-2 text-game-shadow">
          2 Players • 1 Phone • 10 Rounds
        </p>
        <p className="text-foreground/70 text-sm mb-8 text-game-shadow">
          Answer fast to score more points!
        </p>

        <button
          onClick={handleStart}
          className="bg-game-green shadow-[0_6px_0_0_hsl(145,50%,30%)] game-btn-press rounded-2xl px-12 py-5 text-3xl font-bold text-foreground text-game-shadow animate-pulse-glow"
        >
          🎮 PLAY!
        </button>
      </div>

      <div className="mt-10 flex gap-6 text-foreground/60 text-sm text-game-shadow">
        <span>🏆 Be the fastest!</span>
        <span>🧠 1×1 to 10×10</span>
      </div>

      {/* Bottom bar: Privacy Policy + Sound toggle */}
      <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-6">
        <a
          href="https://www.plankpact.com/pp3/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground/40 text-xs underline hover:text-foreground/70 transition-colors"
        >
          Privacy Policy
        </a>
        <button
          onClick={toggleMute}
          className="text-foreground/50 hover:text-foreground/80 transition-colors"
          aria-label={muted ? 'Unmute sound' : 'Mute sound'}
        >
          {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
        <span className="text-foreground/40 text-xs">v2.2</span>
      </div>
    </div>
  );
}
