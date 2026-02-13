// Spaced-repetition learning engine for multiplication
// Persists across games via localStorage

const STORAGE_KEY = 'multiplication-duel-learning';

export interface MissedQuestion {
  a: number;
  b: number;
  missCount: number;       // how many times missed total
  correctStreak: number;   // consecutive correct answers
  lastSeenRound: number;   // round number when last shown (within current game)
  lastSeenGame: number;    // game number when last shown
  addedAtRound: number;    // round when first missed in current game
}

export interface LearningData {
  missed: MissedQuestion[];
  gameCount: number;
}

function getKey(a: number, b: number): string {
  return `${Math.min(a, b)},${Math.max(a, b)}`;
}

export function loadLearning(): LearningData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { missed: [], gameCount: 0 };
}

function saveLearning(data: LearningData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

export function incrementGameCount(): LearningData {
  const data = loadLearning();
  data.gameCount++;
  saveLearning(data);
  return data;
}

export function recordMiss(a: number, b: number, round: number, gameNum: number): void {
  const data = loadLearning();
  const key = getKey(a, b);
  const existing = data.missed.find(m => getKey(m.a, m.b) === key);

  if (existing) {
    existing.missCount++;
    existing.correctStreak = 0;
    existing.lastSeenRound = round;
    existing.lastSeenGame = gameNum;
  } else {
    data.missed.push({
      a: Math.min(a, b),
      b: Math.max(a, b),
      missCount: 1,
      correctStreak: 0,
      lastSeenRound: round,
      lastSeenGame: gameNum,
      addedAtRound: round,
    });
  }
  saveLearning(data);
}

export function recordCorrect(a: number, b: number, round: number, gameNum: number): void {
  const data = loadLearning();
  const key = getKey(a, b);
  const existing = data.missed.find(m => getKey(m.a, m.b) === key);

  if (existing) {
    existing.correctStreak++;
    existing.lastSeenRound = round;
    existing.lastSeenGame = gameNum;

    // Remove from missed pool if answered correctly 3 times in a row
    if (existing.correctStreak >= 3) {
      data.missed = data.missed.filter(m => getKey(m.a, m.b) !== key);
    }
    saveLearning(data);
  }
}

/**
 * Pick a review question from the missed pool, if appropriate.
 * Returns null if no review question should be shown this round.
 * 
 * Strategy:
 * - ~35% chance to pull a review question (if pool has any)
 * - Must have been at least 2 rounds since last seen (spacing effect)
 * - Prioritize by: high miss count, low correct streak, not seen recently
 * - Cross-game: questions missed in previous games get reviewed too
 */
export function pickReviewQuestion(
  currentRound: number,
  currentGame: number
): [number, number] | null {
  const data = loadLearning();
  if (data.missed.length === 0) return null;

  // 35% chance to review
  if (Math.random() > 0.35) return null;

  // Filter: must be 2+ rounds since last seen (within same game)
  // or from a previous game
  const eligible = data.missed.filter(m => {
    if (m.lastSeenGame < currentGame) return true; // from older game, always eligible
    return (currentRound - m.lastSeenRound) >= 2;  // 2-round spacing within game
  });

  if (eligible.length === 0) return null;

  // Weight by priority: more misses + fewer correct streaks = higher weight
  const weighted = eligible.map(m => ({
    ...m,
    weight: (m.missCount * 2) + (1 / (m.correctStreak + 1)) + 
            (m.lastSeenGame < currentGame ? 1.5 : 0), // bonus for cross-game review
  }));

  // Weighted random selection
  const totalWeight = weighted.reduce((s, w) => s + w.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const w of weighted) {
    roll -= w.weight;
    if (roll <= 0) {
      // Update last seen
      const key = getKey(w.a, w.b);
      const entry = data.missed.find(m => getKey(m.a, m.b) === key);
      if (entry) {
        entry.lastSeenRound = currentRound;
        entry.lastSeenGame = currentGame;
        saveLearning(data);
      }
      return Math.random() < 0.5 ? [w.a, w.b] : [w.b, w.a];
    }
  }

  return null;
}
