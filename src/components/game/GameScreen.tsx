import { useEffect, useRef } from 'react';
import { GameState } from '@/hooks/useGameState';
import PlayerHalf from './PlayerHalf';
import TimerBar from './TimerBar';
import RoundSummary from './RoundSummary';
import { playCorrect, playWrong, playTick, playCountdown } from '@/hooks/useSound';

interface GameScreenProps {
  state: GameState;
  onAnswer: (player: 1 | 2, value: number) => void;
  onNextRound: () => void;
}

export default function GameScreen({ state, onAnswer, onNextRound }: GameScreenProps) {
  const prevTimeRef = useRef(state.timeLeft);

  // Sound on timer tick
  useEffect(() => {
    if (state.phase === 'playing' && state.timeLeft !== prevTimeRef.current) {
      if (state.timeLeft <= 3 && state.timeLeft > 0) playCountdown();
      else if (state.timeLeft > 0) playTick();
    }
    prevTimeRef.current = state.timeLeft;
  }, [state.timeLeft, state.phase]);

  // Sound on reveal
  useEffect(() => {
    if (state.phase === 'reveal') {
      if (state.p1Correct || state.p2Correct) playCorrect();
      else playWrong();
    }
  }, [state.phase, state.p1Correct, state.p2Correct]);

  if (!state.roundData) return null;

  return (
    <div className="h-screen flex flex-col relative">
      {/* Player 1 (top, flipped so they read upside down from their side) */}
      <PlayerHalf
        player={1}
        round={state.round}
        totalRounds={state.totalRounds}
        score={state.p1Score}
        roundData={state.roundData}
        answered={state.p1Answer !== null}
        selectedAnswer={state.p1Answer}
        isRevealing={state.phase === 'reveal'}
        isCorrect={state.p1Correct}
        roundPoints={state.p1RoundPoints}
        onAnswer={(v) => onAnswer(1, v)}
        flipped
      />

      {/* Timer divider */}
      <TimerBar timeLeft={state.timeLeft} maxTime={10} />

      {/* Player 2 (bottom, normal orientation) */}
      <PlayerHalf
        player={2}
        round={state.round}
        totalRounds={state.totalRounds}
        score={state.p2Score}
        roundData={state.roundData}
        answered={state.p2Answer !== null}
        selectedAnswer={state.p2Answer}
        isRevealing={state.phase === 'reveal'}
        isCorrect={state.p2Correct}
        roundPoints={state.p2RoundPoints}
        onAnswer={(v) => onAnswer(2, v)}
      />

      {/* Round summary overlay */}
      <RoundSummary state={state} onContinue={onNextRound} />
    </div>
  );
}
