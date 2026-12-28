export type GameScreen = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type DeckId = 'mixed' | 'playful' | 'after_hours' | 'deep_roots';

export type CardType = 'sync' | 'predict' | 'spark';

export type RoundPhase =
  | 'P1_PICK'
  | 'CURTAIN_TO_P2'
  | 'P2_PICK'
  | 'REVEAL'
  | 'SPARK_ACTIVE';

export interface CardPrompt {
  id: string;
  deck: Exclude<DeckId, 'mixed'>;
  type: CardType;
  prompt: string;
  /** Used for sync & predict rounds — exactly 4 crisp options */
  options?: [string, string, string, string];
  /** Used for spark rounds */
  sparkHint?: string;
  /** Optional timer duration in seconds for spark rounds */
  timerSeconds?: number;
}

export interface PlayerState {
  id: 0 | 1;
  name: string;
  score: number;
  doubleTokens: number;
  passTokens: number;
}

export interface RoundResult {
  roundNumber: number;
  card: CardPrompt;
  hotSeatId?: 0 | 1;
  picks: [number | null, number | null];
  doubledBy?: 0 | 1 | null;
  matched?: boolean;
  sparkOutcome?: 'completed' | 'passed';
  chemistryDelta: number;
  pointDeltas: [number, number];
  headline: string;
  saved: boolean;
}

export interface MatchSummary {
  id: string;
  playedAt: string;
  deck: DeckId;
  players: [string, string];
  scores: [number, number];
  chemistry: number;
  maxChemistry: number;
  rankTitle: string;
  bestStreak: number;
  roundsPlayed: number;
  savedCount: number;
}

export interface SavedPreferences {
  playerNames: [string, string];
  deck: DeckId;
  totalRounds: 6 | 9 | 12;
  useCurtain: boolean;
  muted: boolean;
}

export interface SavedArchive {
  nightsPlayed: number;
  bestChemistry: number;
  bestStreak: number;
  history: MatchSummary[];
  favoritePrompts: Array<{
    prompt: string;
    deck: Exclude<DeckId, 'mixed'>;
    type: CardType;
    savedAt: string;
  }>;
}

export interface GameSnapshot {
  deck: DeckId;
  totalRounds: 6 | 9 | 12;
  cards: CardPrompt[];
  currentIndex: number;
  phase: RoundPhase;
  players: [PlayerState, PlayerState];
  chemistry: number;
  streak: number;
  bestStreak: number;
  hotSeatId: 0 | 1;
  currentPicks: [number | null, number | null];
  doubleActive: boolean;
  currentSaved: boolean;
  results: RoundResult[];
  lastResult: RoundResult | null;
}

export const DECK_META: Record<
  DeckId,
  { label: string; subtitle: string; countLabel: string }
> = {
  mixed: {
    label: 'All Decks',
    subtitle: 'Playful, cozy & deep variety',
    countLabel: '60+ cards',
  },
  playful: {
    label: 'First Dates & Play',
    subtitle: 'Light laughs, habits & hypotheticals',
    countLabel: '21 cards',
  },
  after_hours: {
    label: 'After Hours',
    subtitle: 'Flirty warmth & late-night chemistry',
    countLabel: '20 cards',
  },
  deep_roots: {
    label: 'Deep Roots',
    subtitle: 'Memories, values & future dreams',
    countLabel: '20 cards',
  },
};

export const CARD_TYPE_META: Record<
  CardType,
  { label: string; suit: string; accentText: string; accentBorder: string; accentBg: string }
> = {
  sync: {
    label: 'Mind Match',
    suit: '♥',
    accentText: 'text-[#a63434]',
    accentBorder: 'border-[#be4646]/35',
    accentBg: 'bg-[#be4646]/10',
  },
  predict: {
    label: 'Know Me',
    suit: '♦',
    accentText: 'text-[#8c631c]',
    accentBorder: 'border-[#d4a14a]/50',
    accentBg: 'bg-[#d4a14a]/14',
  },
  spark: {
    label: 'Spark Moment',
    suit: '♣',
    accentText: 'text-[#1c5c49]',
    accentBorder: 'border-[#25735c]/35',
    accentBg: 'bg-[#25735c]/10',
  },
};
