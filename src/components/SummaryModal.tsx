import React, { useState } from 'react';
import { Bookmark, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { CARD_TYPE_META, DECK_META } from '../game/types';
import type { GameSnapshot } from '../game/types';
import { getChemistryRank, getMaxChemistry } from '../game/engine';
import { BrassDivider, SuitEmblem } from './Icons';

const CREST_SRC = '/src/assets/images/crest_keepsake_1798459820468.jpg';

interface SummaryModalProps {
  snapshot: GameSnapshot;
  onPlayAgain: () => void;
  onReturnTitle: () => void;
}

export function SummaryModal({
  snapshot,
  onPlayAgain,
  onReturnTitle,
}: SummaryModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const maxChem = getMaxChemistry(snapshot.totalRounds);
  const rank = getChemistryRank(snapshot.chemistry, maxChem);
  const p0 = snapshot.players[0];
  const p1 = snapshot.players[1];
  const savedResults = snapshot.results.filter((r) => r.saved);
  const matchesCount = snapshot.results.filter((r) => r.matched).length;
  const completedSparks = snapshot.results.filter((r) => r.sparkOutcome === 'completed').length;

  const leaderLabel =
    p0.score === p1.score
      ? 'Tied on mind-reads'
      : p0.score > p1.score
        ? `${p0.name} takes the edge`
        : `${p1.name} takes the edge`;

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-y-auto bg-[#081d1a] px-4 py-8 text-[#f8f4ec]">
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 20%, rgba(22,64,56,0.48) 0%, rgba(6,20,18,1) 70%)',
        }}
      />

      <div className="animate-pop-in relative z-10 w-full max-w-[680px] rounded-2xl border border-[#d4a14a]/45 bg-[#0d2b27]/95 p-6 shadow-2xl sm:p-9">
        {/* Keepsake Crest */}
        <div className="flex flex-col items-center text-center">
          <div className="h-24 w-24 overflow-hidden rounded-full border border-[#d4a14a]/50 bg-[#0e2a26] shadow-lg sm:h-28 sm:w-28">
            {!imgFailed ? (
              <img
                src={CREST_SRC}
                alt="Interlocking brass rings keepsake emblem"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover scale-[1.18]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[#d4a14a] font-display text-2xl">
                ∞
              </div>
            )}
          </div>

          <p className="mt-4 text-xs font-medium text-[#d4a14a]">
            {DECK_META[snapshot.deck].label} · {snapshot.totalRounds} rounds
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#f8f4ec] sm:text-4xl text-balance">
            {rank.title}
          </h1>
          <p className="mt-2 max-w-[48ch] text-sm leading-relaxed text-[#c6d6d0]">
            {rank.note}
          </p>
        </div>

        {/* Clean Unboxed Score Metrics */}
        <div className="mt-7 grid grid-cols-3 divide-x divide-[#d4a14a]/22 border-y border-[#d4a14a]/22 py-4 text-center">
          <div>
            <p className="font-display text-2xl font-semibold text-[#e6be72] tabular-nums sm:text-3xl">
              {snapshot.chemistry}
            </p>
            <p className="mt-0.5 text-xs text-[#a5bbb4]">Chemistry</p>
          </div>
          <div>
            <p className="font-display text-2xl font-semibold text-[#f8f4ec] tabular-nums sm:text-3xl">
              {snapshot.bestStreak}
            </p>
            <p className="mt-0.5 text-xs text-[#a5bbb4]">Best Streak</p>
          </div>
          <div>
            <p className="font-display text-2xl font-semibold text-[#f8f4ec] tabular-nums sm:text-3xl">
              {matchesCount + completedSparks}
            </p>
            <p className="mt-0.5 text-xs text-[#a5bbb4]">Synced & Sparked</p>
          </div>
        </div>

        {/* Player Mind-Read Totals */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm text-[#d9e4e0] tabular-nums">
          <span>
            <strong className="font-semibold text-[#f8f4ec]">{p0.name}</strong> {p0.score}
            <span aria-hidden="true" className="mx-2 text-[#d4a14a]/50">·</span>
            <strong className="font-semibold text-[#f8f4ec]">{p1.name}</strong> {p1.score}
          </span>
          <span className="text-xs text-[#e2be76]">{leaderLabel}</span>
        </div>

        {/* Bookmarked Prompts */}
        {savedResults.length > 0 && (
          <section className="mt-6">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#e2be76]">
              <Bookmark className="h-3.5 w-3.5" fill="currentColor" />
              <span>Bookmarked Moments</span>
            </div>
            <ul className="mt-2.5 divide-y divide-[#d4a14a]/14">
              {savedResults.map((res) => {
                const meta = CARD_TYPE_META[res.card.type];
                return (
                  <li key={res.card.id} className="flex items-start gap-2.5 py-2.5 text-sm">
                    <SuitEmblem
                      type={res.card.type}
                      className={`mt-1 h-3.5 w-3.5 shrink-0 ${
                        res.card.type === 'sync'
                          ? 'text-[#de7a7a]'
                          : res.card.type === 'predict'
                            ? 'text-[#e6be72]'
                            : 'text-[#6ac7a7]'
                      }`}
                    />
                    <div>
                      <p className="text-[#eef3f0] leading-snug">{res.card.prompt}</p>
                      <p className="mt-0.5 text-[11px] text-[#9fb3ac]">
                        {meta.label} · {res.headline}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <BrassDivider className="my-6" />

        {/* Actions */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onPlayAgain}
            className="focus-brass brass-coin inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold text-[#181f1d] transition-transform duration-150 hover:scale-[1.01] active:scale-[0.99]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Play Again</span>
          </button>

          <button
            type="button"
            onClick={onReturnTitle}
            className="focus-brass inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg border border-[#d4a14a]/35 bg-[#0a231f] px-6 text-sm font-medium text-[#f2e8d4] transition-colors hover:border-[#d4a14a]/70 hover:bg-[#123731]"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#d4a14a]" />
            <span>Change Setup</span>
          </button>
        </div>
      </div>
    </div>
  );
}
