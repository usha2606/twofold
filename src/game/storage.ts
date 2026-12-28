import type { MatchSummary, SavedArchive, SavedPreferences, CardPrompt } from './types';

const PREFS_KEY = 'twofold_prefs_v1';
const ARCHIVE_KEY = 'twofold_archive_v1';

export const DEFAULT_PREFS: SavedPreferences = {
  playerNames: ['Alex', 'Sam'],
  deck: 'mixed',
  totalRounds: 9,
  useCurtain: true,
  muted: false,
};

export const DEFAULT_ARCHIVE: SavedArchive = {
  nightsPlayed: 0,
  bestChemistry: 0,
  bestStreak: 0,
  history: [],
  favoritePrompts: [],
};

export function loadPreferences(): SavedPreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<SavedPreferences>;
    return {
      playerNames: [
        typeof parsed.playerNames?.[0] === 'string' && parsed.playerNames[0].trim()
          ? parsed.playerNames[0].trim().slice(0, 18)
          : DEFAULT_PREFS.playerNames[0],
        typeof parsed.playerNames?.[1] === 'string' && parsed.playerNames[1].trim()
          ? parsed.playerNames[1].trim().slice(0, 18)
          : DEFAULT_PREFS.playerNames[1],
      ],
      deck:
        parsed.deck === 'mixed' ||
        parsed.deck === 'playful' ||
        parsed.deck === 'after_hours' ||
        parsed.deck === 'deep_roots'
          ? parsed.deck
          : DEFAULT_PREFS.deck,
      totalRounds:
        parsed.totalRounds === 6 || parsed.totalRounds === 9 || parsed.totalRounds === 12
          ? parsed.totalRounds
          : DEFAULT_PREFS.totalRounds,
      useCurtain:
        typeof parsed.useCurtain === 'boolean' ? parsed.useCurtain : DEFAULT_PREFS.useCurtain,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : DEFAULT_PREFS.muted,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePreferences(prefs: SavedPreferences) {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadArchive(): SavedArchive {
  try {
    const raw = window.localStorage.getItem(ARCHIVE_KEY);
    if (!raw) return DEFAULT_ARCHIVE;
    const parsed = JSON.parse(raw) as Partial<SavedArchive>;
    return {
      nightsPlayed: typeof parsed.nightsPlayed === 'number' ? parsed.nightsPlayed : 0,
      bestChemistry: typeof parsed.bestChemistry === 'number' ? parsed.bestChemistry : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 12) : [],
      favoritePrompts: Array.isArray(parsed.favoritePrompts)
        ? parsed.favoritePrompts.slice(0, 24)
        : [],
    };
  } catch {
    return DEFAULT_ARCHIVE;
  }
}

export function recordMatchSummary(summary: MatchSummary, savedCards: CardPrompt[]): SavedArchive {
  const current = loadArchive();
  const nextFavorites = [...current.favoritePrompts];

  for (const card of savedCards) {
    if (!nextFavorites.some((f) => f.prompt === card.prompt)) {
      nextFavorites.unshift({
        prompt: card.prompt,
        deck: card.deck,
        type: card.type,
        savedAt: summary.playedAt,
      });
    }
  }

  const next: SavedArchive = {
    nightsPlayed: current.nightsPlayed + 1,
    bestChemistry: Math.max(current.bestChemistry, summary.chemistry),
    bestStreak: Math.max(current.bestStreak, summary.bestStreak),
    history: [summary, ...current.history].slice(0, 12),
    favoritePrompts: nextFavorites.slice(0, 24),
  };

  try {
    window.localStorage.setItem(ARCHIVE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }

  return next;
}

export function clearArchive(): SavedArchive {
  try {
    window.localStorage.removeItem(ARCHIVE_KEY);
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_ARCHIVE;
}
