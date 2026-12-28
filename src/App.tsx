import { useCallback, useEffect, useRef, useState } from 'react';
import { parlorAudio } from './game/audio';
import {
  buildMatchSummary,
  createInitialSnapshot,
  resolvePromptText,
} from './game/engine';
import {
  clearArchive,
  loadArchive,
  loadPreferences,
  recordMatchSummary,
  savePreferences,
} from './game/storage';
import type {
  GameScreen,
  GameSnapshot,
  RoundResult,
  SavedArchive,
  SavedPreferences,
} from './game/types';
import { GameTable } from './components/GameTable';
import { PauseModal } from './components/PauseModal';
import { SummaryModal } from './components/SummaryModal';
import { TitleScreen } from './components/TitleScreen';

export default function App() {
  const [prefs, setPrefs] = useState<SavedPreferences>(() => loadPreferences());
  const [archive, setArchive] = useState<SavedArchive>(() => loadArchive());
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Sync mute state with Web Audio engine
  useEffect(() => {
    parlorAudio.setMuted(prefs.muted);
    savePreferences(prefs);
  }, [prefs]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((text: string) => {
    setToastText(text);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastText(null);
    }, 1850);
  }, []);

  const handleUpdatePrefs = useCallback((patch: Partial<SavedPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const startNewGame = useCallback(() => {
    const cleanNames: [string, string] = [
      prefs.playerNames[0].trim() || 'Alex',
      prefs.playerNames[1].trim() || 'Sam',
    ];
    if (
      cleanNames[0] !== prefs.playerNames[0] ||
      cleanNames[1] !== prefs.playerNames[1]
    ) {
      setPrefs((prev) => ({ ...prev, playerNames: cleanNames }));
    }
    const next = createInitialSnapshot(prefs.deck, prefs.totalRounds, cleanNames);
    setSnapshot(next);
    setScreen('PLAYING');
    parlorAudio.playCardDeal();
  }, [prefs]);

  const finishMatch = useCallback((finalSnap: GameSnapshot) => {
    const summary = buildMatchSummary(finalSnap);
    const savedCards = finalSnap.results
      .filter((r) => r.saved)
      .map((r) => ({
        ...r.card,
        prompt: resolvePromptText(
          r.card.prompt,
          finalSnap.players[r.hotSeatId ?? 0].name,
          finalSnap.players[(r.hotSeatId ?? 0) === 0 ? 1 : 0].name
        ),
      }));
    const updatedArchive = recordMatchSummary(summary, savedCards);
    setArchive(updatedArchive);
    setScreen('GAME_OVER');
    parlorAudio.playVictory();
  }, []);

  const handlePickOption = useCallback(
    (optionIndex: number) => {
      if (!snapshot || (snapshot.phase !== 'P1_PICK' && snapshot.phase !== 'P2_PICK')) return;
      const card = snapshot.cards[snapshot.currentIndex];
      if (!card.options || optionIndex < 0 || optionIndex >= card.options.length) return;

      const hotSeatId = snapshot.hotSeatId;
      const guesserId: 0 | 1 = hotSeatId === 0 ? 1 : 0;

      if (snapshot.phase === 'P1_PICK') {
        const actorId: 0 | 1 = card.type === 'predict' ? hotSeatId : 0;
        const nextPicks: [number | null, number | null] = [...snapshot.currentPicks];
        nextPicks[actorId] = optionIndex;

        parlorAudio.playLock();
        showToast(`${snapshot.players[actorId].name} locked in`);

        setSnapshot({
          ...snapshot,
          currentPicks: nextPicks,
          phase: prefs.useCurtain ? 'CURTAIN_TO_P2' : 'P2_PICK',
        });
        return;
      }

      // P2_PICK -> score & simultaneous card flip reveal!
      const actorId: 0 | 1 = card.type === 'predict' ? guesserId : 1;
      const firstId: 0 | 1 = card.type === 'predict' ? hotSeatId : 0;
      const nextPicks: [number | null, number | null] = [...snapshot.currentPicks];
      nextPicks[actorId] = optionIndex;

      const matched = nextPicks[0] === nextPicks[1];
      const nextStreak = matched ? snapshot.streak + 1 : 0;
      const nextBestStreak = Math.max(snapshot.bestStreak, nextStreak);
      const streakBonus = matched && nextStreak >= 3 ? 1 : 0;

      const nextPlayers: [typeof snapshot.players[0], typeof snapshot.players[1]] = [
        { ...snapshot.players[0] },
        { ...snapshot.players[1] },
      ];

      let chemistryDelta = 0;
      let doubledBy: 0 | 1 | null = null;
      const pointDeltas: [number, number] = [0, 0];
      let headline = '';

      if (card.type === 'sync') {
        if (matched) {
          chemistryDelta = 2 + streakBonus;
          pointDeltas[0] = 1;
          pointDeltas[1] = 1;
          nextPlayers[0].score += 1;
          nextPlayers[1].score += 1;
          headline = nextStreak >= 3 ? 'In Total Sync!' : 'Mind Match!';
          parlorAudio.playMatchChime(nextStreak);
        } else {
          chemistryDelta = 0;
          headline = 'Two Different Angles';
          parlorAudio.playMissSoft();
        }
      } else {
        // Predict round
        if (snapshot.doubleActive && nextPlayers[guesserId].doubleTokens > 0) {
          doubledBy = guesserId;
          nextPlayers[guesserId].doubleTokens -= 1;
        }

        if (matched) {
          const guessPoints = doubledBy !== null ? 4 : 2;
          chemistryDelta = (doubledBy !== null ? 2 : 1) + streakBonus;
          pointDeltas[guesserId] = guessPoints;
          nextPlayers[guesserId].score += guessPoints;
          headline =
            doubledBy !== null
              ? `${nextPlayers[guesserId].name} Nailed the Double!`
              : `${nextPlayers[guesserId].name} Read Your Mind!`;
          parlorAudio.playMatchChime(nextStreak);
        } else {
          if (doubledBy !== null) {
            pointDeltas[guesserId] = -1;
            nextPlayers[guesserId].score = Math.max(0, nextPlayers[guesserId].score - 1);
          }
          headline = `${nextPlayers[firstId].name} Kept You Guessing`;
          parlorAudio.playMissSoft();
        }
      }

      parlorAudio.playCardFlip();

      const result: RoundResult = {
        roundNumber: snapshot.currentIndex + 1,
        card,
        hotSeatId: card.type === 'predict' ? hotSeatId : undefined,
        picks: nextPicks,
        doubledBy,
        matched,
        chemistryDelta,
        pointDeltas,
        headline,
        saved: snapshot.currentSaved,
      };

      setSnapshot({
        ...snapshot,
        players: nextPlayers,
        currentPicks: nextPicks,
        chemistry: snapshot.chemistry + chemistryDelta,
        streak: nextStreak,
        bestStreak: nextBestStreak,
        phase: 'REVEAL',
        doubleActive: false,
        lastResult: result,
        results: [...snapshot.results, result],
      });
    },
    [snapshot, prefs.useCurtain, showToast]
  );

  const handleRevealCurtain = useCallback(() => {
    setSnapshot((prev) => {
      if (!prev || prev.phase !== 'CURTAIN_TO_P2') return prev;
      parlorAudio.playSelect();
      return { ...prev, phase: 'P2_PICK' };
    });
  }, []);

  const handleToggleDouble = useCallback(() => {
    setSnapshot((prev) => {
      if (!prev || prev.phase !== 'P2_PICK') return prev;
      const card = prev.cards[prev.currentIndex];
      if (card.type !== 'predict') return prev;
      const guesserId: 0 | 1 = prev.hotSeatId === 0 ? 1 : 0;
      if (prev.players[guesserId].doubleTokens <= 0) return prev;
      const nextActive = !prev.doubleActive;
      parlorAudio.playTokenClink(nextActive);
      return { ...prev, doubleActive: nextActive };
    });
  }, []);

  const handleToggleSaveCurrent = useCallback(() => {
    setSnapshot((prev) => {
      if (!prev) return prev;
      const nextSaved = !prev.currentSaved;
      if (nextSaved) {
        parlorAudio.playHeartSave();
        showToast('Saved to keepsakes');
      }
      // Sync saved flag on lastResult & results if already revealed
      if (prev.phase === 'REVEAL' && prev.lastResult) {
        const updatedLast = { ...prev.lastResult, saved: nextSaved };
        const updatedResults = [...prev.results];
        updatedResults[updatedResults.length - 1] = updatedLast;
        return {
          ...prev,
          currentSaved: nextSaved,
          lastResult: updatedLast,
          results: updatedResults,
        };
      }
      return { ...prev, currentSaved: nextSaved };
    });
  }, [showToast]);

  const handleSparkOutcome = useCallback(
    (outcome: 'completed' | 'passed') => {
      if (!snapshot || snapshot.phase !== 'SPARK_ACTIVE') return;
      const card = snapshot.cards[snapshot.currentIndex];
      const nextPlayers: [typeof snapshot.players[0], typeof snapshot.players[1]] = [
        { ...snapshot.players[0] },
        { ...snapshot.players[1] },
      ];

      let chemistryDelta = 0;
      let headline = 'Spark Moment Passed';
      if (outcome === 'completed') {
        chemistryDelta = 2;
        headline = 'Shared Moment Complete';
        parlorAudio.playMatchChime(snapshot.streak + 1);
        showToast('+2 Chemistry');
      } else {
        if (nextPlayers[0].passTokens >= nextPlayers[1].passTokens && nextPlayers[0].passTokens > 0) {
          nextPlayers[0].passTokens -= 1;
        } else if (nextPlayers[1].passTokens > 0) {
          nextPlayers[1].passTokens -= 1;
        }
        parlorAudio.playSelect();
      }

      const result: RoundResult = {
        roundNumber: snapshot.currentIndex + 1,
        card,
        picks: [null, null],
        sparkOutcome: outcome,
        chemistryDelta,
        pointDeltas: [0, 0],
        headline,
        saved: snapshot.currentSaved,
      };

      const updatedSnap: GameSnapshot = {
        ...snapshot,
        players: nextPlayers,
        chemistry: snapshot.chemistry + chemistryDelta,
        lastResult: result,
        results: [...snapshot.results, result],
      };

      const nextIndex = snapshot.currentIndex + 1;
      if (nextIndex >= snapshot.totalRounds) {
        setSnapshot(updatedSnap);
        finishMatch(updatedSnap);
        return;
      }

      const nextCard = snapshot.cards[nextIndex];
      const nextHotSeat: 0 | 1 =
        nextCard.type === 'predict' ? (snapshot.hotSeatId === 0 ? 1 : 0) : snapshot.hotSeatId;

      parlorAudio.playCardDeal();
      setSnapshot({
        ...updatedSnap,
        currentIndex: nextIndex,
        phase: nextCard.type === 'spark' ? 'SPARK_ACTIVE' : 'P1_PICK',
        hotSeatId: nextHotSeat,
        currentPicks: [null, null],
        doubleActive: false,
        currentSaved: false,
        lastResult: null,
      });
    },
    [snapshot, finishMatch, showToast]
  );

  const handleNextRound = useCallback(() => {
    if (!snapshot || snapshot.phase !== 'REVEAL' || !snapshot.lastResult) return;
    const nextIndex = snapshot.currentIndex + 1;
    if (nextIndex >= snapshot.totalRounds) {
      finishMatch(snapshot);
      return;
    }
    const nextCard = snapshot.cards[nextIndex];
    const nextHotSeat: 0 | 1 =
      nextCard.type === 'predict' ? (snapshot.hotSeatId === 0 ? 1 : 0) : snapshot.hotSeatId;

    parlorAudio.playCardDeal();
    setSnapshot({
      ...snapshot,
      currentIndex: nextIndex,
      phase: nextCard.type === 'spark' ? 'SPARK_ACTIVE' : 'P1_PICK',
      hotSeatId: nextHotSeat,
      currentPicks: [null, null],
      doubleActive: false,
      currentSaved: false,
      lastResult: null,
    });
  }, [snapshot, finishMatch]);

  // Global keyboard shortcuts matched to game state
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (e.key.toLowerCase() === 'm' && !isTyping) {
        e.preventDefault();
        setPrefs((prev) => ({ ...prev, muted: !prev.muted }));
        return;
      }

      if (e.key === 'Escape') {
        if (screen === 'PLAYING') {
          e.preventDefault();
          setScreen('PAUSED');
        } else if (screen === 'PAUSED') {
          e.preventDefault();
          setScreen('PLAYING');
        }
        return;
      }

      if (isTyping) return;

      if (screen === 'TITLE_MENU' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startNewGame();
        return;
      }

      if (screen === 'GAME_OVER' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startNewGame();
        return;
      }

      if (screen !== 'PLAYING' || !snapshot) return;

      if (snapshot.phase === 'P1_PICK' || snapshot.phase === 'P2_PICK') {
        if (['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault();
          handlePickOption(Number(e.key) - 1);
          return;
        }
        if (e.key.toLowerCase() === 'd' && snapshot.phase === 'P2_PICK') {
          e.preventDefault();
          handleToggleDouble();
          return;
        }
      }

      if (e.key === 'Enter' || e.key === ' ') {
        if (snapshot.phase === 'CURTAIN_TO_P2') {
          e.preventDefault();
          handleRevealCurtain();
        } else if (snapshot.phase === 'REVEAL') {
          e.preventDefault();
          handleNextRound();
        } else if (snapshot.phase === 'SPARK_ACTIVE') {
          e.preventDefault();
          handleSparkOutcome('completed');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    snapshot,
    startNewGame,
    handlePickOption,
    handleRevealCurtain,
    handleNextRound,
    handleToggleDouble,
    handleSparkOutcome,
  ]);

  if (screen === 'TITLE_MENU' || !snapshot) {
    return (
      <TitleScreen
        prefs={prefs}
        archive={archive}
        onUpdatePrefs={handleUpdatePrefs}
        onStart={startNewGame}
        onClearArchive={() => setArchive(clearArchive())}
      />
    );
  }

  if (screen === 'GAME_OVER') {
    return (
      <SummaryModal
        snapshot={snapshot}
        onPlayAgain={startNewGame}
        onReturnTitle={() => setScreen('TITLE_MENU')}
      />
    );
  }

  return (
    <>
      <GameTable
        snapshot={snapshot}
        muted={prefs.muted}
        onToggleMute={() => handleUpdatePrefs({ muted: !prefs.muted })}
        onOpenPause={() => setScreen('PAUSED')}
        onPickOption={handlePickOption}
        onRevealCurtain={handleRevealCurtain}
        onToggleDouble={handleToggleDouble}
        onSparkComplete={() => handleSparkOutcome('completed')}
        onSparkPass={() => handleSparkOutcome('passed')}
        onNextRound={handleNextRound}
        onToggleSaveCurrent={handleToggleSaveCurrent}
        toastText={toastText}
      />

      {screen === 'PAUSED' && (
        <PauseModal
          muted={prefs.muted}
          useCurtain={prefs.useCurtain}
          onResume={() => setScreen('PLAYING')}
          onToggleMute={() => handleUpdatePrefs({ muted: !prefs.muted })}
          onToggleCurtain={() => handleUpdatePrefs({ useCurtain: !prefs.useCurtain })}
          onRestart={startNewGame}
          onReturnTitle={() => setScreen('TITLE_MENU')}
        />
      )}
    </>
  );
}
