import { useGameState } from '@/hooks/useGameState';
import StartScreen from '@/components/game/StartScreen';
import GameScreen from '@/components/game/GameScreen';
import ResultsScreen from '@/components/game/ResultsScreen';

const Index = () => {
  const { state, startGame, submitAnswer, nextRound, resetGame } = useGameState();

  if (state.phase === 'menu') {
    return <StartScreen onStart={startGame} />;
  }

  if (state.phase === 'results') {
    return <ResultsScreen p1Score={state.p1Score} p2Score={state.p2Score} onPlayAgain={resetGame} />;
  }

  return (
    <GameScreen
      state={state}
      onAnswer={submitAnswer}
      onNextRound={nextRound}
    />
  );
};

export default Index;
