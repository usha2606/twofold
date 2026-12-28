import React, { useState } from 'react';
import { BookOpen, Volume2, VolumeX, X, Trash2 } from 'lucide-react';
import { DECK_META } from '../game/types';
import type { DeckId, SavedArchive, SavedPreferences } from '../game/types';
import { BrassDivider, TwofoldTitleLockup } from './Icons';

const TITLE_ART_SRC = '/src/assets/images/title_keyart_1798459820276.jpg';

const DECK_ORDER: DeckId[] = ['mixed', 'playful', 'after_hours', 'deep_roots'];
const ROUND_OPTIONS: Array<6 | 9 | 12> = [6, 9, 12];

interface TitleScreenProps {
  prefs: SavedPreferences;
  archive: SavedArchive;
  onUpdatePrefs: (patch: Partial<SavedPreferences>) => void;
  onStart: () => void;
  onClearArchive: () => void;
}

export function TitleScreen({
  prefs,
  archive,
  onUpdatePrefs,
  onStart,
  onClearArchive,
}: TitleScreenProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [showArchive, setShowArchive] = useState(false);

  return (
    <div className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#071b18] text-[#f8f4ec]">
      {/* Key-art backdrop */}
      {!imgFailed && (
        <img
          src={TITLE_ART_SRC}
          alt="Moody candlelit velvet card table with hourglass and playing cards"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-95"
        />
      )}

      {/* Measured contrast scrim preserving right-side hourglass, olive sprig & candle glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(96deg, rgba(6,22,19,0.96) 0%, rgba(7,26,23,0.9) 38%, rgba(8,29,26,0.52) 64%, rgba(8,29,26,0.18) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(0deg, rgba(6,20,18,0.84) 0%, transparent 28%, transparent 82%, rgba(6,20,18,0.45) 100%)',
        }}
      />

      {/* Minimal top-right audio & keepsake controls (never a navbar) */}
      <div className="absolute right-5 top-5 z-20 flex items-center gap-2 sm:right-8 sm:top-6">
        {archive.nightsPlayed > 0 && (
          <button
            type="button"
            onClick={() => setShowArchive(true)}
            className="focus-brass inline-flex h-10 items-center gap-2 rounded-lg border border-[#d4a14a]/30 bg-[#0b2622]/75 px-3.5 text-xs font-medium text-[#f2e8d4] transition-colors hover:border-[#d4a14a]/65 hover:bg-[#113530]/85 whitespace-nowrap shrink-0"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#d4a14a]" />
            <span>Keepsakes</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => onUpdatePrefs({ muted: !prefs.muted })}
          aria-label={prefs.muted ? 'Unmute sound' : 'Mute sound'}
          className="focus-brass flex h-10 w-10 items-center justify-center rounded-lg border border-[#d4a14a]/30 bg-[#0b2622]/75 text-[#f2e8d4] transition-colors hover:border-[#d4a14a]/65 hover:bg-[#113530]/85 shrink-0"
        >
          {prefs.muted ? <VolumeX className="h-4 w-4 text-[#b4c4bf]" /> : <Volume2 className="h-4 w-4 text-[#d4a14a]" />}
        </button>
      </div>

      {/* Main Left-Anchored Setup Panel over Calm Velvet Negative Space */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
        <div className="w-full max-w-[460px] animate-deal-in">
          <TwofoldTitleLockup className="-ml-1" />

          <p className="mt-2 max-w-[42ch] text-[15px] leading-relaxed text-[#d3dfd9]">
            Secret picks, bold double-downs, and unhurried sparks designed to be played side by side.
          </p>

          {/* Compact unboxed record line when returning */}
          {archive.nightsPlayed > 0 && (
            <p className="mt-3 text-xs text-[#d4a14a]/90 tabular-nums">
              {archive.nightsPlayed} {archive.nightsPlayed === 1 ? 'night' : 'nights'} played
              <span aria-hidden="true" className="mx-2 text-[#d4a14a]/45">·</span>
              Best chemistry {archive.bestChemistry}
              <span aria-hidden="true" className="mx-2 text-[#d4a14a]/45">·</span>
              Top streak {archive.bestStreak}
            </p>
          )}

          {/* Setup Surface */}
          <div className="mt-7 space-y-5">
            {/* Player names */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="player-1-name"
                  className="mb-1.5 block text-xs font-medium text-[#c2d2cc]"
                >
                  Player 1
                </label>
                <input
                  id="player-1-name"
                  type="text"
                  maxLength={18}
                  value={prefs.playerNames[0]}
                  onChange={(e) =>
                    onUpdatePrefs({
                      playerNames: [e.target.value, prefs.playerNames[1]],
                    })
                  }
                  placeholder="Alex"
                  className="focus-brass h-11 w-full rounded-lg border border-[#d4a14a]/28 bg-[#0b2723]/80 px-3.5 text-sm font-medium text-[#f8f4ec] placeholder:text-[#7c948d] transition-colors hover:border-[#d4a14a]/50"
                />
              </div>
              <div>
                <label
                  htmlFor="player-2-name"
                  className="mb-1.5 block text-xs font-medium text-[#c2d2cc]"
                >
                  Player 2
                </label>
                <input
                  id="player-2-name"
                  type="text"
                  maxLength={18}
                  value={prefs.playerNames[1]}
                  onChange={(e) =>
                    onUpdatePrefs({
                      playerNames: [prefs.playerNames[0], e.target.value],
                    })
                  }
                  placeholder="Sam"
                  className="focus-brass h-11 w-full rounded-lg border border-[#d4a14a]/28 bg-[#0b2723]/80 px-3.5 text-sm font-medium text-[#f8f4ec] placeholder:text-[#7c948d] transition-colors hover:border-[#d4a14a]/50"
                />
              </div>
            </div>

            {/* Deck Selection */}
            <div>
              <p className="mb-2 text-xs font-medium text-[#c2d2cc]">Choose deck</p>
              <div className="grid grid-cols-2 gap-2">
                {DECK_ORDER.map((deckId) => {
                  const meta = DECK_META[deckId];
                  const active = prefs.deck === deckId;
                  return (
                    <button
                      key={deckId}
                      type="button"
                      onClick={() => onUpdatePrefs({ deck: deckId })}
                      className={`focus-brass flex min-h-[58px] flex-col items-start justify-center rounded-lg border px-3.5 py-2.5 text-left transition-all duration-150 ${
                        active
                          ? 'border-[#d4a14a] bg-[#f8f4ec] text-[#182220] shadow-[0_8px_22px_-8px_rgba(0,0,0,0.6)]'
                          : 'border-[#d4a14a]/24 bg-[#0b2723]/72 text-[#e6edea] hover:border-[#d4a14a]/55 hover:bg-[#10332e]/80'
                      }`}
                    >
                      <span className="text-sm font-semibold leading-tight whitespace-nowrap">
                        {meta.label}
                      </span>
                      <span
                        className={`mt-0.5 text-[11px] leading-tight ${
                          active ? 'text-[#4c5b57]' : 'text-[#9bb0a9]'
                        }`}
                      >
                        {meta.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Round length & privacy pass toggle */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-0.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-[#c2d2cc]">Rounds</span>
                <div className="inline-flex rounded-lg border border-[#d4a14a]/28 bg-[#0b2723]/80 p-0.5">
                  {ROUND_OPTIONS.map((count) => {
                    const active = prefs.totalRounds === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        onClick={() => onUpdatePrefs({ totalRounds: count })}
                        className={`focus-brass h-9 min-w-[40px] rounded-md px-2.5 text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#d4a14a] text-[#131d1b]'
                            : 'text-[#d4e0db] hover:text-[#f8f4ec]'
                        }`}
                      >
                        {count}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={prefs.useCurtain}
                onClick={() => onUpdatePrefs({ useCurtain: !prefs.useCurtain })}
                className="focus-brass inline-flex h-10 items-center gap-2.5 rounded-lg text-xs font-medium text-[#d4e0db] hover:text-[#f8f4ec] whitespace-nowrap shrink-0"
              >
                <span>Hide picks between turns</span>
                <span
                  className={`relative inline-flex h-5 w-9 items-center rounded-full border transition-colors ${
                    prefs.useCurtain
                      ? 'border-[#d4a14a] bg-[#d4a14a]/35'
                      : 'border-[#5c7670] bg-[#0b2723]'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 rounded-full bg-[#f8f4ec] transition-transform duration-150 ${
                      prefs.useCurtain ? 'translate-x-[17px]' : 'translate-x-[2px]'
                    }`}
                  />
                </span>
              </button>
            </div>

            {/* Primary CTA */}
            <div className="pt-2">
              <button
                type="button"
                onClick={onStart}
                className="focus-brass brass-coin flex h-12 w-full items-center justify-center rounded-lg px-6 text-[15px] font-semibold tracking-wide text-[#181f1d] transition-transform duration-150 hover:scale-[1.01] active:scale-[0.99]"
              >
                Start Game
              </button>

              <p className="mt-4 text-center text-xs text-[#9cb0a9] sm:text-left">
                1–4 Select · D Double-Down · Enter Advance · M Mute · Esc Pause
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Keepsake Archive Modal */}
      {showArchive && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#04100e]/82 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Keepsake Archive"
          onClick={() => setShowArchive(false)}
        >
          <div
            className="animate-pop-in relative flex max-h-[82vh] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border border-[#d4a14a]/40 bg-[#0d2b27] text-[#f8f4ec] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#d4a14a]/20 px-6 py-4">
              <div>
                <h2 className="font-display text-xl font-semibold">Saved Keepsakes</h2>
                <p className="text-xs text-[#a5bbb4] tabular-nums">
                  {archive.nightsPlayed} nights · Best chemistry {archive.bestChemistry} · Best streak {archive.bestStreak}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowArchive(false)}
                aria-label="Close keepsakes"
                className="focus-brass flex h-9 w-9 items-center justify-center rounded-lg text-[#b7cbc5] hover:bg-[#163f39] hover:text-[#f8f4ec]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              {archive.favoritePrompts.length > 0 && (
                <section>
                  <h3 className="text-xs font-semibold tracking-wide text-[#e2be76]">
                    Bookmarked Prompts
                  </h3>
                  <ul className="mt-3 divide-y divide-[#d4a14a]/14">
                    {archive.favoritePrompts.slice(0, 8).map((fav, idx) => (
                      <li key={idx} className="py-2.5 text-sm leading-snug text-[#e7eee9]">
                        <p>{fav.prompt}</p>
                        <p className="mt-1 text-[11px] text-[#9cb0a9]">
                          {DECK_META[fav.deck].label} · {fav.savedAt}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {archive.favoritePrompts.length > 0 && archive.history.length > 0 && <BrassDivider />}

              {archive.history.length > 0 && (
                <section>
                  <h3 className="text-xs font-semibold tracking-wide text-[#e2be76]">
                    Recent Nights
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {archive.history.slice(0, 6).map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-4 border-b border-[#d4a14a]/12 pb-2.5 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-[#f8f4ec] truncate">
                            {item.players[0]} & {item.players[1]} — {item.rankTitle}
                          </p>
                          <p className="text-xs text-[#9cb0a9] tabular-nums">
                            {item.playedAt} · {DECK_META[item.deck].label} · {item.scores[0]}–{item.scores[1]}
                          </p>
                        </div>
                        <span className="shrink-0 font-display text-base font-semibold text-[#e2be76] tabular-nums">
                          {item.chemistry}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[#d4a14a]/20 px-6 py-3.5">
              <button
                type="button"
                onClick={() => {
                  onClearArchive();
                  setShowArchive(false);
                }}
                className="focus-brass inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-[#d88c8c] hover:text-[#f1aaaa]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear History</span>
              </button>
              <button
                type="button"
                onClick={() => setShowArchive(false)}
                className="focus-brass rounded-lg bg-[#f8f4ec] px-4 py-2 text-xs font-semibold text-[#182220] hover:bg-[#ebe3d4]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
