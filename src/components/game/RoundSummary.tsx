import { useState, useCallback } from 'react';
import { GameState } from '@/hooks/useGameState';

interface RoundSummaryProps {
  state: GameState;
  onContinue: () => void;
}

export default function RoundSummary({ state, onContinue }: RoundSummaryProps) {
  const [p1Ready, setP1Ready] = useState(false);
  const [p2Ready, setP2Ready] = useState(false);

  const handleP1 = useCallback(() => {
    setP1Ready(true);
    if (p2Ready) { setP1Ready(false); setP2Ready(false); onContinue(); }
  }, [p2Ready, onContinue]);

  const handleP2 = useCallback(() => {
    setP2Ready(true);
    if (p1Ready) { setP1Ready(false); setP2Ready(false); onContinue(); }
  }, [p1Ready, onContinue]);

  if (state.phase !== 'reveal' || !state.roundData) return null;

  const { a, b, correctAnswer } = state.roundData;

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-black/60 backdrop-blur-sm">
      {/* Player 1 summary (top, rotated) */}
      <div className="flex-1 flex items-center justify-center rotate-180 p-3">
        <SummaryCard
          player={1}
          a={a} b={b} correctAnswer={correctAnswer}
          round={state.round} totalRounds={state.totalRounds}
          myCorrect={state.p1Correct} myPoints={state.p1RoundPoints} myAnswer={state.p1Answer}
          opCorrect={state.p2Correct} opPoints={state.p2RoundPoints} opAnswer={state.p2Answer}
          myTotal={state.p1Score} opTotal={state.p2Score}
          ready={p1Ready} otherReady={p2Ready}
          onContinue={handleP1}
        />
      </div>

      {/* Divider */}
      <div className="h-1 bg-game-yellow shrink-0" />

      {/* Player 2 summary (bottom, normal) */}
      <div className="flex-1 flex items-center justify-center p-3">
        <SummaryCard
          player={2}
          a={a} b={b} correctAnswer={correctAnswer}
          round={state.round} totalRounds={state.totalRounds}
          myCorrect={state.p2Correct} myPoints={state.p2RoundPoints} myAnswer={state.p2Answer}
          opCorrect={state.p1Correct} opPoints={state.p1RoundPoints} opAnswer={state.p1Answer}
          myTotal={state.p2Score} opTotal={state.p1Score}
          ready={p2Ready} otherReady={p1Ready}
          onContinue={handleP2}
        />
      </div>
    </div>
  );
}

function SummaryCard({ player, a, b, correctAnswer, round, totalRounds,
  myCorrect, myPoints, myAnswer, opCorrect, opPoints, opAnswer,
  myTotal, opTotal, ready, otherReady, onContinue }: {
  player: 1 | 2;
  a: number; b: number; correctAnswer: number;
  round: number; totalRounds: number;
  myCorrect: boolean | null; myPoints: number; myAnswer: number | null;
  opCorrect: boolean | null; opPoints: number; opAnswer: number | null;
  myTotal: number; opTotal: number;
  ready: boolean; otherReady: boolean;
  onContinue: () => void;
}) {
  const myLabel = `Player ${player}`;
  const opLabel = `Player ${player === 1 ? 2 : 1}`;

  return (
    <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-4 w-full max-w-xs animate-bounce-in shadow-2xl">
      {/* Equation */}
      <div className="text-center mb-2">
        <div className="text-xs font-bold text-foreground/60">Round {round}/{totalRounds}</div>
        <div className="text-3xl font-bold text-foreground text-game-shadow-lg">
          {a} × {b} = {correctAnswer}
        </div>
      </div>

      {/* Results row */}
      <div className="flex gap-2 mb-2">
        <div className={`flex-1 rounded-xl py-2 text-center ${myCorrect ? 'bg-game-green/30' : 'bg-game-red/30'}`}>
          <div className="text-xs font-bold text-foreground/70">{myLabel}</div>
          <div className="text-xl">{myCorrect ? '✅' : myAnswer === null ? '⏰' : '❌'}</div>
          <div className={`text-sm font-bold text-game-shadow ${myPoints > 0 ? 'text-game-yellow' : 'text-foreground/50'}`}>+{myPoints}</div>
          {myPoints === 1.5 && <div className="text-[10px] text-game-yellow/80">⚡ Faster!</div>}
          {myCorrect && myPoints === 1 && opCorrect && <div className="text-[10px] text-foreground/50">2nd answer</div>}
        </div>
        <div className={`flex-1 rounded-xl py-2 text-center ${opCorrect ? 'bg-game-green/30' : 'bg-game-red/30'}`}>
          <div className="text-xs font-bold text-foreground/70">{opLabel}</div>
          <div className="text-xl">{opCorrect ? '✅' : opAnswer === null ? '⏰' : '❌'}</div>
          <div className={`text-sm font-bold text-game-shadow ${opPoints > 0 ? 'text-game-yellow' : 'text-foreground/50'}`}>+{opPoints}</div>
          {opPoints === 1.5 && <div className="text-[10px] text-game-yellow/80">⚡ Faster!</div>}
          {opCorrect && opPoints === 1 && myCorrect && <div className="text-[10px] text-foreground/50">2nd answer</div>}
        </div>
      </div>

      {/* Score */}
      <div className="flex justify-center gap-4 bg-white/10 rounded-xl py-2 px-3 mb-3">
        <div className="text-center">
          <div className="text-[10px] font-bold text-foreground/50">{myLabel}</div>
          <div className="text-xl font-bold text-game-yellow text-game-shadow">{myTotal}</div>
        </div>
        <div className="text-lg font-bold text-foreground/30 self-center">—</div>
        <div className="text-center">
          <div className="text-[10px] font-bold text-foreground/50">{opLabel}</div>
          <div className="text-xl font-bold text-game-yellow text-game-shadow">{opTotal}</div>
        </div>
      </div>

      {/* Continue button */}
      <button
        onClick={onContinue}
        disabled={ready}
        className={`w-full rounded-xl py-3 text-lg font-bold text-foreground text-game-shadow game-btn-press transition-all
          ${ready
            ? 'bg-white/20 cursor-default'
            : 'bg-game-green shadow-[0_4px_0_0_hsl(145,50%,30%)] animate-pulse-glow'
          }`}
      >
        {ready
          ? (otherReady ? '🚀 Go!' : '⏳ Waiting...')
          : '👆 Continue'}
      </button>
    </div>
  );
}
