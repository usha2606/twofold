import { ALL_CARDS } from './decks';
import type { CardPrompt, DeckId, GameSnapshot, MatchSummary } from './types';

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Builds a balanced deck with a lively rhythm:
 * sync -> predict -> spark -> sync -> predict -> spark...
 * Ensures every match mixes mind-matching, wagering predictions, and real conversation moments.
 */
export function buildMatchDeck(deckId: DeckId, totalRounds: 6 | 9 | 12): CardPrompt[] {
  const pool = deckId === 'mixed' ? ALL_CARDS : ALL_CARDS.filter((c) => c.deck === deckId);

  const syncCards = shuffle(pool.filter((c) => c.type === 'sync'));
  const predictCards = shuffle(pool.filter((c) => c.type === 'predict'));
  const sparkCards = shuffle(pool.filter((c) => c.type === 'spark'));

  const pattern: Array<'sync' | 'predict' | 'spark'> = ['sync', 'predict', 'spark'];
  const selected: CardPrompt[] = [];

  let si = 0;
  let pi = 0;
  let ki = 0;

  for (let i = 0; i < totalRounds; i++) {
    const want = pattern[i % pattern.length];
    if (want === 'sync' && si < syncCards.length) {
      selected.push(syncCards[si++]);
    } else if (want === 'predict' && pi < predictCards.length) {
      selected.push(predictCards[pi++]);
    } else if (want === 'spark' && ki < sparkCards.length) {
      selected.push(sparkCards[ki++]);
    } else {
      // Fallback if a pool runs dry
      const remainder = shuffle(pool.filter((c) => !selected.some((s) => s.id === c.id)));
      if (remainder[0]) selected.push(remainder[0]);
    }
  }

  return selected;
}

export function createInitialSnapshot(
  deck: DeckId,
  totalRounds: 6 | 9 | 12,
  playerNames: [string, string]
): GameSnapshot {
  const cards = buildMatchDeck(deck, totalRounds);
  const firstCard = cards[0];
  const initialPhase = firstCard?.type === 'spark' ? 'SPARK_ACTIVE' : 'P1_PICK';

  return {
    deck,
    totalRounds,
    cards,
    currentIndex: 0,
    phase: initialPhase,
    players: [
      { id: 0, name: playerNames[0].trim() || 'Alex', score: 0, doubleTokens: 1, passTokens: 2 },
      { id: 1, name: playerNames[1].trim() || 'Sam', score: 0, doubleTokens: 1, passTokens: 2 },
    ],
    chemistry: 0,
    streak: 0,
    bestStreak: 0,
    hotSeatId: 0,
    currentPicks: [null, null],
    doubleActive: false,
    currentSaved: false,
    results: [],
    lastResult: null,
  };
}

export function getMaxChemistry(totalRounds: number): number {
  return totalRounds * 2 + 2;
}

export function getChemistryRank(chemistry: number, maxChemistry: number): {
  title: string;
  note: string;
} {
  const ratio = maxChemistry > 0 ? chemistry / maxChemistry : 0;
  if (ratio >= 0.85) {
    return {
      title: 'Telepathic Duo',
      note: 'You two practically finish each other’s sentences before they start.',
    };
  }
  if (ratio >= 0.65) {
    return {
      title: 'Kindred Spirits',
      note: 'Warm intuition, sharp guesses, and effortless chemistry all night.',
    };
  }
  if (ratio >= 0.45) {
    return {
      title: 'Easy Groove',
      note: 'A fun mix of dead-on reads and surprises worth talking about.',
    };
  }
  if (ratio >= 0.25) {
    return {
      title: 'Plot Twisters',
      note: 'You still know how to keep each other delightfully guessing.',
    };
  }
  return {
    title: 'Fresh Mystery',
    note: 'Plenty of new stories left to uncover on round two.',
  };
}

export function buildMatchSummary(snapshot: GameSnapshot): MatchSummary {
  const maxChem = getMaxChemistry(snapshot.totalRounds);
  const rank = getChemistryRank(snapshot.chemistry, maxChem);

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    playedAt: new Date().toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    deck: snapshot.deck,
    players: [snapshot.players[0].name, snapshot.players[1].name],
    scores: [snapshot.players[0].score, snapshot.players[1].score],
    chemistry: snapshot.chemistry,
    maxChemistry: maxChem,
    rankTitle: rank.title,
    bestStreak: snapshot.bestStreak,
    roundsPlayed: snapshot.results.length,
    savedCount: snapshot.results.filter((r) => r.saved).length,
  };
}

/** Personalizes prompt text containing {A} or {B} placeholders when needed */
export function resolvePromptText(prompt: string, hotSeatName: string, otherName: string): string {
  return prompt.replace(/\{HOT\}/g, hotSeatName).replace(/\{OTHER\}/g, otherName);
}

/** Personalizes option labels that reference player names */
export function resolveOptionText(
  option: string,
  player0: string,
  player1: string
): string {
  return option.replace(/\{P1\}/g, player0).replace(/\{P2\}/g, player1);
}
