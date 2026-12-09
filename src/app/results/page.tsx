'use client';

import { useCallback, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { GameResults } from '@/lib/game-engine';
import { formatDecimal, formatDuration, formatInteger } from '@/lib/format';

const STORAGE_KEY = 'gameResults';

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
}

// Parsing the raw string yields a new object every time, so the parsed value
// is memoized against the exact string it came from. React requires a stable
// snapshot to avoid an infinite render loop.
let cachedRaw: string | null = null;
let cachedParsed: GameResults | null = null;

function parseResults(raw: string | null): GameResults | null {
  if (raw === null) return null;
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedParsed = JSON.parse(raw) as GameResults;
    } catch {
      cachedParsed = null;
    }
  }
  return cachedParsed;
}

function getSnapshot(): GameResults | null {
  return parseResults(sessionStorage.getItem(STORAGE_KEY));
}

// The server has no sessionStorage, so it always reports "no results". Reading
// through useSyncExternalStore keeps the server and the first client render in
// agreement, then picks up the stored results right after hydration.
function useStoredResults() {
  const getServerSnapshot = useCallback(() => null as GameResults | null, []);
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export default function ResultsPage() {
  const results = useStoredResults();

  if (!results) {
    return (
      <main id="main" className="min-h-screen bg-zinc-50 flex items-center justify-center px-6">
        <div className="max-w-sm w-full text-center">
          <h1 className="text-xl font-semibold mb-2">No Results Yet</h1>
          <p className="text-zinc-600 mb-6 text-pretty">
            Finish a line to see your speed, accuracy and distance here.
          </p>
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

  const stats = [
    { label: 'WPM', value: formatInteger(results.wpm) },
    { label: 'Accuracy', value: `${formatInteger(results.accuracy)}%` },
    { label: 'Avg speed', value: `${formatInteger(results.avgSpeed)} km/h` },
    { label: 'Top speed', value: `${formatInteger(results.topSpeed)} km/h` },
    { label: 'Distance', value: `${formatDecimal(results.totalDistance)} km` },
    { label: 'Time', value: formatDuration(results.totalTime) },
  ];

  return (
    <main id="main" className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center px-6 py-12">
      <div className="max-w-lg w-full">
        <p className="text-center text-sm text-zinc-600 mb-5">Line complete</p>

        <h1 className="mb-8">
          <span className="sbahn-sign sbahn-sign--plate block">
            <span className="station-target">{results.lineName}</span>
          </span>
        </h1>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="text-xs text-zinc-500 mb-3">
            {formatInteger(results.stationCount)} stations &middot;{' '}
            {formatInteger(results.totalKeystrokes)} keystrokes &middot;{' '}
            {formatInteger(results.errors)} errors
          </div>

          <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 mb-6">
            {results.stations.map((name, index) => (
              <li key={index} className="flex min-w-0 items-center gap-1.5">
                {index > 0 && (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: results.lineColor }}
                    aria-hidden="true"
                  />
                )}
                <span className="text-sm text-zinc-700 break-words">{name}</span>
              </li>
            ))}
          </ol>

          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-zinc-200 bg-zinc-200 sm:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-white p-4 text-center">
                <dd className="text-lg font-bold tabular-nums text-zinc-900">
                  {stat.value}
                </dd>
                <dt className="text-xs text-zinc-500">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-6 flex gap-3">
          <Link
            href={`/play?city=${results.cityId}&line=${results.lineId}`}
            className="flex-1 py-3 px-4 bg-sbahn-green text-white font-medium rounded-lg text-center hover:bg-sbahn-green-dark active:bg-sbahn-green-dark transition-colors"
          >
            Restart This Line
          </Link>
          <Link
            href="/select"
            className="flex-1 py-3 px-4 bg-zinc-100 text-zinc-700 font-medium rounded-lg text-center hover:bg-zinc-200 active:bg-zinc-200 transition-colors"
          >
            Choose Another Line
          </Link>
        </div>
      </div>
    </main>
  );
}
