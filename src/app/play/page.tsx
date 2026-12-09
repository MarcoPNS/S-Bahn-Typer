'use client';

import { Suspense } from 'react';
import { useReducer, useEffect, useCallback, useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { SbahnMap } from '@/components/SbahnMap';
import { StationInput } from '@/components/StationInput';
import { Speedometer } from '@/components/Speedometer';
import { ProgressBar } from '@/components/ProgressBar';
import { getLineById, resolveStations } from '@/data';
import { formatDuration } from '@/lib/format';
import { pickTextOn } from '@/lib/color';
import {
  gameReducer,
  initialState,
  calculateLiveWPM,
  calculateAccuracy,
  calculateSpeed,
  checkStationComplete,
  buildResults,
} from '@/lib/game-engine';

function PlayContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const networkId = searchParams.get('city') || 'rhein-ruhr';
  const lineId = searchParams.get('line') || 's5';

  const result = getLineById(networkId, lineId);
  const network = result?.network;
  const line = result?.line;
  const resolvedStations = useMemo(
    () => (network && line ? resolveStations(network, line) : []),
    [network, line]
  );

  const [state, dispatch] = useReducer(gameReducer, initialState);
  const [wpm, setWpm] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);

  const currentStation = resolvedStations[state.currentStationIndex];
  const previousStation = resolvedStations[state.currentStationIndex - 1];
  const nextStation = resolvedStations[state.currentStationIndex + 1];

  useEffect(() => {
    dispatch({ type: 'START_GAME' });
  }, []);

  useEffect(() => {
    if (resolvedStations.length === 0) return;
    const interval = setInterval(() => {
      setWpm(calculateLiveWPM(state.typedText, state.startTime));
      setSpeed(
        calculateSpeed(
          resolvedStations,
          state.stationTimes,
          state.currentStationIndex,
          state.startTime
        )
      );
      if (state.startTime) {
        setElapsedTime(Date.now() - state.startTime);
      }
    }, 100);
    return () => clearInterval(interval);
  }, [state.typedText, state.startTime, state.stationTimes, state.currentStationIndex, resolvedStations]);

  const handleType = useCallback(
    (char: string) => {
      if (!currentStation || !line || state.isComplete) return;

      const expectedChar = currentStation.station.name[state.typedText.length];
      const isCorrect = char.toLowerCase() === expectedChar?.toLowerCase();

      dispatch({ type: 'TYPE_CHAR', char, isCorrect });

      const newTypedText = state.typedText + char;
      if (checkStationComplete(newTypedText, currentStation.station.name)) {
        if (state.currentStationIndex >= resolvedStations.length - 1) {
          dispatch({ type: 'END_GAME' });
          const endTime = Date.now();
          const finalState = {
            ...state,
            endTime,
            isComplete: true,
            typedText: newTypedText,
            totalCharsTyped: state.totalCharsTyped + 1,
            totalKeystrokes: state.totalKeystrokes + 1,
            errors: isCorrect ? state.errors : state.errors + 1,
          };
          const results = buildResults(
            finalState,
            resolvedStations,
            line.name,
            line.color,
            networkId,
            lineId
          );
          sessionStorage.setItem('gameResults', JSON.stringify(results));
          router.push('/results');
        } else {
          dispatch({ type: 'COMPLETE_STATION' });
        }
      }
    },
    [currentStation, state, line, router, networkId, lineId, resolvedStations]
  );

  const handleDelete = useCallback(() => {
    if (state.typedText.length > 0) {
      dispatch({ type: 'DELETE_CHAR' });
    }
  }, [state.typedText.length]);

  if (!network || !line || !currentStation) {
    return (
      <main id="main" className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Line Not Found</h1>
          <Link
            href="/select"
            className="inline-block px-4 py-2 bg-sbahn-green text-white rounded-lg hover:bg-sbahn-green-dark transition-colors"
          >
            Choose a Line
          </Link>
        </div>
      </main>
    );
  }

  const accuracy = calculateAccuracy(state.totalKeystrokes, state.errors);

  return (
    <main id="main" className="game-screen">
      <header className="game-topbar">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <h1 className="shrink-0 text-base font-bold sm:text-lg">
            S-Bahn{"\u00A0"}Typer
          </h1>
          <div
            className="min-w-0 truncate px-3 py-1 rounded-full text-sm font-medium"
            style={{ backgroundColor: line.color, color: pickTextOn(line.color) }}
          >
            {line.name}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-4 sm:gap-6">
          {/* Stats update ~10x/second; announced politely so screen-reader
              users hear progress without being interrupted mid-sentence. */}
          <div className="text-center" aria-live="polite" aria-atomic="true">
            <div className="text-xs text-zinc-500">Accuracy</div>
            <div className="font-bold tabular-nums">{accuracy}%</div>
          </div>
          <div className="text-center" aria-live="polite" aria-atomic="true">
            <div className="text-xs text-zinc-500">WPM</div>
            <div className="font-bold tabular-nums">{wpm}</div>
          </div>
          <Link
            href="/select"
            className="px-2 py-2 text-sm text-zinc-600 hover:text-zinc-900 transition-colors sm:px-4"
          >
            End Run
          </Link>
        </div>
      </header>

      <div className="map-area">
        <SbahnMap
          network={network}
          line={line}
          currentStationIndex={state.currentStationIndex}
          typedLength={state.typedText.length}
          zoom={3}
        />
      </div>

      <div className="dashboard">
        <div className="shrink-0">
          <Speedometer speed={speed} />
        </div>
        <div className="min-w-0 flex-1 sm:mx-8">
          <ProgressBar
            current={state.currentStationIndex}
            total={resolvedStations.length}
            color={line.color}
          />
        </div>
        <div className="shrink-0 text-center">
          <div className="text-xs text-zinc-500">Time</div>
          <div className="font-bold tabular-nums">
            {formatDuration(elapsedTime)}
          </div>
        </div>
      </div>

      <div className="station-input-area">
        <StationInput
          station={currentStation}
          typedText={state.typedText}
          onType={handleType}
          onDelete={handleDelete}
          previousStation={previousStation}
          nextStation={nextStation}
        />
      </div>
    </main>
  );
}

export default function PlayPage() {
  return (
    <Suspense
      fallback={
        <main
          id="main"
          className="min-h-screen flex items-center justify-center bg-zinc-50"
        >
          <div className="text-center">
            <h1 className="text-xl font-bold mb-2">S-Bahn{"\u00A0"}Typer</h1>
            <p className="text-zinc-600">Loading the line…</p>
          </div>
        </main>
      }
    >
      <PlayContent />
    </Suspense>
  );
}
