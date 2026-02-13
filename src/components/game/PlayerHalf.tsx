import { RoundData } from '@/hooks/useGameState';

const BTN_COLORS = [
  'bg-game-red shadow-[0_4px_0_0_hsl(0,60%,40%)]',
  'bg-game-green shadow-[0_4px_0_0_hsl(145,50%,30%)]',
  'bg-game-purple shadow-[0_4px_0_0_hsl(280,45%,35%)]',
  'bg-game-orange shadow-[0_4px_0_0_hsl(30,70%,40%)]',
];

interface PlayerHalfProps {
  player: 1 | 2;
  round: number;
  totalRounds: number;
  score: number;
  roundData: RoundData;
  answered: boolean;
  selectedAnswer: number | null;
  isRevealing: boolean;
  isCorrect: boolean | null;
  roundPoints: number;
  onAnswer: (value: number) => void;
  flipped?: boolean;
}

export default function PlayerHalf({
  player, round, totalRounds, score, roundData,
  answered, selectedAnswer, isRevealing, isCorrect, roundPoints, onAnswer, flipped
}: PlayerHalfProps) {
  const options = player === 1 ? roundData.p1Options : roundData.p2Options;
  const bgClass = player === 1
    ? 'bg-gradient-to-b from-sky-400 via-sky-500 to-blue-600'
    : 'bg-gradient-to-b from-amber-400 via-orange-400 to-orange-500';

  return (
    <div className={`flex-1 flex flex-col items-center justify-center px-3 py-2 relative overflow-hidden ${bgClass} ${flipped ? 'rotate-180' : ''}`}>
      {/* Decorative circles */}
      <div className="absolute top-2 left-2 w-12 h-12 rounded-full bg-white/10" />
      <div className="absolute bottom-4 right-4 w-16 h-16 rounded-full bg-white/10" />
      <div className="absolute top-1/3 right-2 w-8 h-8 rounded-full bg-white/5" />

      {/* Player label + round + score */}
      <div className="flex items-center justify-between w-full mb-1 px-1">
        <div className="bg-white/20 backdrop-blur-sm rounded-full px-3 py-0.5 text-xs font-bold text-foreground text-game-shadow">
          ⭐ {score} pts
        </div>
        <div className="text-sm font-bold text-foreground text-game-shadow">
          Player {player}
        </div>
        <div className="bg-white/20 backdrop-blur-sm rounded-full px-3 py-0.5 text-xs font-bold text-foreground text-game-shadow">
          {round}/{totalRounds}
        </div>
      </div>

      {/* Question */}
      <div className="text-4xl font-bold text-foreground text-game-shadow-lg my-1 animate-pop">
        {roundData.a} × {roundData.b} = ?
      </div>

      {answered && !isRevealing ? (
        <div className="flex items-center justify-center w-full max-w-xs mt-1 h-[120px]">
          <div className="text-lg font-bold text-foreground/60 text-game-shadow animate-pulse">
            ⏳ Waiting for Player {player === 1 ? 2 : 1}...
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 w-full max-w-xs mt-1">
          {options.map((opt, i) => {
            const isCorrectAnswer = opt.value === roundData.correctAnswer;
            const isSelected = selectedAnswer === opt.value;
            let extraClass = '';

            if (isRevealing) {
              if (isCorrectAnswer) {
                extraClass = '!bg-game-green ring-4 ring-white animate-bounce-in';
              } else if (isSelected && !isCorrectAnswer) {
                extraClass = '!bg-gray-500 opacity-60 animate-shake';
              } else {
                extraClass = 'opacity-40';
              }
            }

            return (
              <button
                key={opt.label}
                disabled={answered || isRevealing}
                onClick={() => onAnswer(opt.value)}
                className={`
                  ${BTN_COLORS[i]} ${extraClass}
                  game-btn-press rounded-xl py-3 px-4
                  text-xl font-bold text-foreground text-game-shadow
                  transition-all duration-150 active:scale-95
                  disabled:cursor-default
                `}
              >
                {opt.label}. {opt.value}
              </button>
            );
          })}
        </div>
      )}

      {/* Reveal feedback */}
      {isRevealing && (
        <div className={`mt-1 text-lg font-bold text-game-shadow animate-bounce-in ${isCorrect ? 'text-game-yellow' : 'text-foreground/70'}`}>
          {isCorrect ? `✅ +${roundPoints}` : '❌ Wrong!'}
          {selectedAnswer === null && !isCorrect && ' ⏰ Time\'s up!'}
        </div>
      )}
    </div>
  );
}
