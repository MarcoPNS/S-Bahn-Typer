'use client';

import { Suspense } from 'react';
import { useReducer, useEffect, useCallback, useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SbahnMap } from '@/components/SbahnMap';
import { StationInput } from '@/components/StationInput';
import { Speedometer } from '@/components/Speedometer';
import { ProgressBar } from '@/components/ProgressBar';
import { getLineById, resolveStations } from '@/data';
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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Line not found</h1>
          <button
            onClick={() => router.push('/select')}
            className="px-4 py-2 bg-green-600 text-white rounded-lg"
          >
            Choose a line
          </button>
        </div>
      </div>
    );
  }

  const accuracy = calculateAccuracy(state.totalKeystrokes, state.errors);

  return (
    <div className="game-screen">
      <header className="game-topbar">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold">S-BAHN TYPER</h1>
          <div
            className="px-3 py-1 rounded-full text-white text-sm font-medium"
            style={{ backgroundColor: line.color }}
          >
            {line.name}
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-center">
            <div className="text-xs text-zinc-500">Accuracy</div>
            <div className="font-bold tabular-nums">{accuracy}%</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-zinc-500">WPM</div>
            <div className="font-bold tabular-nums">{wpm}</div>
          </div>
          <button
            onClick={() => router.push('/select')}
            className="px-4 py-2 text-sm text-zinc-600 hover:text-zinc-900 transition-colors"
          >
            Exit
          </button>
        </div>
      </header>

      <div className="map-area">
        <SbahnMap
          network={network}
          line={line}
          currentStationIndex={state.currentStationIndex}
          typedLength={state.typedText.length}
          zoom={1.5}
        />
      </div>

      <div className="dashboard">
        <Speedometer speed={speed} />
        <div className="flex-1 max-w-md mx-8">
          <ProgressBar
            current={state.currentStationIndex}
            total={resolvedStations.length}
            color={line.color}
          />
        </div>
        <div className="text-center">
          <div className="text-xs text-zinc-500">Time</div>
          <div className="font-bold tabular-nums">
            {formatTime(elapsedTime)}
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
    </div>
  );
}

export default function PlayPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <PlayContent />
    </Suspense>
  );
}

function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}
