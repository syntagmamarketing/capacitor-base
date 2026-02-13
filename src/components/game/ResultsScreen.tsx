import { useEffect } from 'react';
import { playGameOver } from '@/hooks/useSound';

interface ResultsScreenProps {
  p1Score: number;
  p2Score: number;
  onPlayAgain: () => void;
}

export default function ResultsScreen({ p1Score, p2Score, onPlayAgain }: ResultsScreenProps) {
  useEffect(() => { playGameOver(); }, []);

  const winner = p1Score > p2Score ? 1 : p2Score > p1Score ? 2 : 0;

  return (
    <div className="h-screen flex flex-col">
      {/* Player 1 half (rotated) */}
      <div className="flex-1 flex items-center justify-center rotate-180 bg-gradient-to-b from-indigo-600 via-purple-600 to-pink-500 p-4 relative overflow-hidden">
        <ResultCard winner={winner} myPlayer={1} p1Score={p1Score} p2Score={p2Score} onPlayAgain={onPlayAgain} />
      </div>

      <div className="h-1 bg-game-yellow shrink-0" />

      {/* Player 2 half (normal) */}
      <div className="flex-1 flex items-center justify-center bg-gradient-to-b from-indigo-600 via-purple-600 to-pink-500 p-4 relative overflow-hidden">
        <ResultCard winner={winner} myPlayer={2} p1Score={p1Score} p2Score={p2Score} onPlayAgain={onPlayAgain} />
      </div>
    </div>
  );
}

function ResultCard({ winner, myPlayer, p1Score, p2Score, onPlayAgain }: {
  winner: number; myPlayer: 1 | 2; p1Score: number; p2Score: number; onPlayAgain: () => void;
}) {
  const iWin = winner === myPlayer;
  const tie = winner === 0;
  const myScore = myPlayer === 1 ? p1Score : p2Score;
  const opScore = myPlayer === 1 ? p2Score : p1Score;

  return (
    <div className="w-full max-w-xs animate-bounce-in text-center">
      <div className="text-2xl font-bold text-game-yellow text-game-shadow-lg mb-2">🏁 Game Over!</div>

      {tie ? (
        <div className="text-xl font-bold text-foreground text-game-shadow mb-3">🤝 It's a Tie!</div>
      ) : (
        <div className="text-xl font-bold text-foreground text-game-shadow mb-3">
          {iWin ? '🎉 You Win! 👑' : '😅 You Lost!'}
        </div>
      )}

      <div className="flex justify-center gap-4 bg-white/10 rounded-2xl py-3 px-4 mb-4">
        <div className="text-center">
          <div className="text-xs font-bold text-foreground/60">You (P{myPlayer})</div>
          <div className={`text-3xl font-bold text-game-shadow ${iWin || tie ? 'text-game-yellow' : 'text-foreground/70'}`}>{myScore}</div>
        </div>
        <div className="text-xl font-bold text-foreground/30 self-center">—</div>
        <div className="text-center">
          <div className="text-xs font-bold text-foreground/60">P{myPlayer === 1 ? 2 : 1}</div>
          <div className={`text-3xl font-bold text-game-shadow ${!iWin && !tie ? 'text-game-yellow' : 'text-foreground/70'}`}>{opScore}</div>
        </div>
      </div>

      <button
        onClick={onPlayAgain}
        className="w-full bg-game-green shadow-[0_4px_0_0_hsl(145,50%,30%)] game-btn-press rounded-2xl py-3 text-xl font-bold text-foreground text-game-shadow animate-pulse-glow"
      >
        🔄 Play Again!
      </button>
    </div>
  );
}
