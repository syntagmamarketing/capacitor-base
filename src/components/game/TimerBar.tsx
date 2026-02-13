interface TimerBarProps {
  timeLeft: number;
  maxTime: number;
}

export default function TimerBar({ timeLeft, maxTime }: TimerBarProps) {
  const pct = (timeLeft / maxTime) * 100;
  const urgent = timeLeft <= 3;

  return (
    <div className="w-full bg-gray-800/60 h-10 flex items-center justify-center relative z-10 shrink-0">
      <div
        className={`absolute left-0 top-0 h-full transition-all duration-1000 ease-linear rounded-r-full ${
          urgent ? 'bg-game-red' : 'bg-game-yellow'
        }`}
        style={{ width: `${pct}%` }}
      />
      <span className={`relative z-10 text-2xl font-bold text-foreground text-game-shadow ${urgent ? 'animate-pulse-glow' : ''}`}>
        ⏱ {timeLeft}
      </span>
    </div>
  );
}
