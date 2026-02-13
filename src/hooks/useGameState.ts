import { useState, useCallback, useRef, useEffect } from 'react';
import { pickReviewQuestion, recordMiss, recordCorrect, incrementGameCount } from './useLearning';

export interface RoundData {
  a: number;
  b: number;
  correctAnswer: number;
  p1Options: { label: string; value: number }[];
  p2Options: { label: string; value: number }[];
}

export interface GameState {
  phase: 'menu' | 'playing' | 'reveal' | 'results';
  round: number;
  totalRounds: number;
  p1Score: number;
  p2Score: number;
  p1Answer: number | null;
  p2Answer: number | null;
  p1AnswerTime: number | null;
  p2AnswerTime: number | null;
  timeLeft: number;
  roundData: RoundData | null;
  p1Correct: boolean | null;
  p2Correct: boolean | null;
  p1RoundPoints: number;
  p2RoundPoints: number;
}

const LABELS = ['A', 'B', 'C', 'D'];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// === Difficulty-based question pools ===
// Easy (20%): one factor is 1, 2, 5, or 10 — kids learn these patterns first
// Medium (50%): mid-range combos like 3×4, 4×6, 6×6
// Hard (30%): the notoriously tricky ones: 6×7, 6×8, 7×8, 8×9, etc.

const EASY_FACTORS = new Set([1, 2, 5, 10]);
const HARD_PAIRS: [number, number][] = [
  [6,7],[6,8],[6,9],[7,7],[7,8],[7,9],[8,8],[8,9],[9,9],
];
const hardSet = new Set(HARD_PAIRS.map(([a,b]) => `${a},${b}`));

const EASY_POOL: [number, number][] = [];
const MEDIUM_POOL: [number, number][] = [];

for (let a = 1; a <= 10; a++) {
  for (let b = a; b <= 10; b++) {
    if (hardSet.has(`${a},${b}`)) continue;
    if (EASY_FACTORS.has(a) || EASY_FACTORS.has(b)) {
      EASY_POOL.push([a, b]);
    } else {
      MEDIUM_POOL.push([a, b]);
    }
  }
}

function pickQuestion(): [number, number] {
  const roll = Math.random();
  let pool: [number, number][];
  if (roll < 0.2) pool = EASY_POOL;       // 20% easy
  else if (roll < 0.7) pool = MEDIUM_POOL; // 50% medium
  else pool = HARD_PAIRS;                  // 30% hard

  const [a, b] = pool[Math.floor(Math.random() * pool.length)];
  return Math.random() < 0.5 ? [a, b] : [b, a];
}

function generateWrongAnswers(correct: number, a: number, b: number): number[] {
  const wrongs = new Set<number>();
  // Believable wrong answers based on common kid mistakes
  const candidates = shuffle([
    a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, // adjacent table entries
    correct + a, correct - a, correct + b, correct - b,    // off by one factor
    correct + 1, correct - 1, correct + 2, correct - 2,    // close neighbors
  ]);
  for (const val of candidates) {
    if (val > 0 && val !== correct) wrongs.add(val);
    if (wrongs.size >= 3) break;
  }
  let f = 1;
  while (wrongs.size < 3) {
    if (correct + f > 0 && !wrongs.has(correct + f)) wrongs.add(correct + f);
    if (wrongs.size < 3 && correct - f > 0 && !wrongs.has(correct - f)) wrongs.add(correct - f);
    f++;
  }
  return Array.from(wrongs).slice(0, 3);
}

function generateRound(currentRound: number, currentGame: number): RoundData {
  // Try a review question first (spaced repetition)
  const review = pickReviewQuestion(currentRound, currentGame);
  const [a, b] = review ?? pickQuestion();
  const correctAnswer = a * b;
  const wrongs = generateWrongAnswers(correctAnswer, a, b);
  const allAnswers = [correctAnswer, ...wrongs];

  let p1Shuffled = shuffle(allAnswers);
  let p2Shuffled = shuffle(allAnswers);

  const p1CorrectIdx = p1Shuffled.indexOf(correctAnswer);
  const p2CorrectIdx = p2Shuffled.indexOf(correctAnswer);
  if (p1CorrectIdx === p2CorrectIdx) {
    const swapIdx = (p2CorrectIdx + 1 + Math.floor(Math.random() * 3)) % 4;
    [p2Shuffled[p2CorrectIdx], p2Shuffled[swapIdx]] = [p2Shuffled[swapIdx], p2Shuffled[p2CorrectIdx]];
  }

  return {
    a, b, correctAnswer,
    p1Options: p1Shuffled.map((v, i) => ({ label: LABELS[i], value: v })),
    p2Options: p2Shuffled.map((v, i) => ({ label: LABELS[i], value: v })),
  };
}

export function useGameState() {
  const [state, setState] = useState<GameState>({
    phase: 'menu',
    round: 0,
    totalRounds: 10,
    p1Score: 0,
    p2Score: 0,
    p1Answer: null,
    p2Answer: null,
    p1AnswerTime: null,
    p2AnswerTime: null,
    timeLeft: 10,
    roundData: null,
    p1Correct: null,
    p2Correct: null,
    p1RoundPoints: 0,
    p2RoundPoints: 0,
  });

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const roundStartRef = useRef<number>(0);
  const gameNumRef = useRef<number>(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const calculatePoints = useCallback((s: GameState): { p1Points: number; p2Points: number; p1Correct: boolean; p2Correct: boolean } => {
    const rd = s.roundData!;
    const p1c = s.p1Answer === rd.correctAnswer;
    const p2c = s.p2Answer === rd.correctAnswer;

    let p1Points = 0, p2Points = 0;

    if (p1c && p2c) {
      if (s.p1AnswerTime !== null && s.p2AnswerTime !== null) {
        if (s.p1AnswerTime < s.p2AnswerTime) {
          p1Points = 1.5; p2Points = 1;
        } else if (s.p2AnswerTime < s.p1AnswerTime) {
          p1Points = 1; p2Points = 1.5;
        } else {
          p1Points = 1.25; p2Points = 1.25;
        }
      }
    } else if (p1c) {
      p1Points = 1;
    } else if (p2c) {
      p2Points = 1;
    }

    return { p1Points, p2Points, p1Correct: p1c, p2Correct: p2c };
  }, []);

  const endRound = useCallback(() => {
    clearTimer();
    setState(prev => {
      const { p1Points, p2Points, p1Correct, p2Correct } = calculatePoints(prev);
      const rd = prev.roundData!;
      const gameNum = gameNumRef.current;

      // Record learning data: if BOTH wrong, it's a miss
      // If at least one correct, record correct for the question
      if (!p1Correct && !p2Correct) {
        recordMiss(rd.a, rd.b, prev.round, gameNum);
      } else {
        recordCorrect(rd.a, rd.b, prev.round, gameNum);
      }

      return {
        ...prev,
        phase: 'reveal',
        p1Score: prev.p1Score + p1Points,
        p2Score: prev.p2Score + p2Points,
        p1Correct,
        p2Correct,
        p1RoundPoints: p1Points,
        p2RoundPoints: p2Points,
      };
    });
  }, [clearTimer, calculatePoints]);

  const startRound = useCallback(() => {
    setState(prev => {
      const nextRoundNum = prev.round + 1;
      const rd = generateRound(nextRoundNum, gameNumRef.current);
      roundStartRef.current = Date.now();
      return {
        ...prev,
        phase: 'playing',
        round: nextRoundNum,
        p1Answer: null,
        p2Answer: null,
        p1AnswerTime: null,
        p2AnswerTime: null,
        timeLeft: 10,
        roundData: rd,
        p1Correct: null,
        p2Correct: null,
        p1RoundPoints: 0,
        p2RoundPoints: 0,
      };
    });

    clearTimer();
    timerRef.current = setInterval(() => {
      setState(prev => {
        if (prev.timeLeft <= 1) {
          return { ...prev, timeLeft: 0 };
        }
        return { ...prev, timeLeft: prev.timeLeft - 1 };
      });
    }, 1000);
  }, [clearTimer]);

  // Watch for timer hitting 0 or both answered
  useEffect(() => {
    if (state.phase === 'playing') {
      if (state.timeLeft <= 0 || (state.p1Answer !== null && state.p2Answer !== null)) {
        endRound();
      }
    }
  }, [state.timeLeft, state.p1Answer, state.p2Answer, state.phase, endRound]);

  const submitAnswer = useCallback((player: 1 | 2, value: number) => {
    const answerTime = Date.now() - roundStartRef.current;
    setState(prev => {
      if (prev.phase !== 'playing') return prev;
      if (player === 1 && prev.p1Answer !== null) return prev;
      if (player === 2 && prev.p2Answer !== null) return prev;
      if (player === 1) return { ...prev, p1Answer: value, p1AnswerTime: answerTime };
      return { ...prev, p2Answer: value, p2AnswerTime: answerTime };
    });
  }, []);

  const nextRound = useCallback(() => {
    if (state.round >= state.totalRounds) {
      clearTimer();
      setState(prev => ({ ...prev, phase: 'results' }));
    } else {
      startRound();
    }
  }, [state.round, state.totalRounds, startRound, clearTimer]);

  const startGame = useCallback(() => {
    const data = incrementGameCount();
    gameNumRef.current = data.gameCount;
    setState({
      phase: 'menu',
      round: 0,
      totalRounds: 10,
      p1Score: 0,
      p2Score: 0,
      p1Answer: null,
      p2Answer: null,
      p1AnswerTime: null,
      p2AnswerTime: null,
      timeLeft: 10,
      roundData: null,
      p1Correct: null,
      p2Correct: null,
      p1RoundPoints: 0,
      p2RoundPoints: 0,
    });
    setTimeout(() => startRound(), 50);
  }, [startRound]);

  const resetGame = useCallback(() => {
    clearTimer();
    setState({
      phase: 'menu',
      round: 0,
      totalRounds: 10,
      p1Score: 0,
      p2Score: 0,
      p1Answer: null,
      p2Answer: null,
      p1AnswerTime: null,
      p2AnswerTime: null,
      timeLeft: 10,
      roundData: null,
      p1Correct: null,
      p2Correct: null,
      p1RoundPoints: 0,
      p2RoundPoints: 0,
    });
  }, [clearTimer]);

  return { state, startGame, submitAnswer, nextRound, resetGame };
}
