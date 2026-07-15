'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { GameResults } from '@/lib/game-engine';

export default function ResultsPage() {
  const router = useRouter();
  const [results] = useState<GameResults | null>(() => {
    if (typeof window === 'undefined') return null;
    const stored = sessionStorage.getItem('gameResults');
    return stored ? JSON.parse(stored) : null;
  });

  if (!results) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-zinc-500 mb-4">No results found</p>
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

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center px-6 py-12">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-10 h-10 text-green-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-bold mb-2">Line Complete!</h1>
        <div className="flex items-center justify-center gap-2 mb-8">
          <div
            className="w-6 h-6 rounded-full"
            style={{ backgroundColor: results.lineColor }}
          />
          <p className="text-zinc-600">{results.lineName}</p>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-zinc-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-zinc-900">{results.wpm}</div>
            <div className="text-xs text-zinc-500">WPM</div>
          </div>
          <div className="bg-zinc-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-zinc-900">{results.accuracy}%</div>
            <div className="text-xs text-zinc-500">Accuracy</div>
          </div>
          <div className="bg-zinc-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-zinc-900">{results.avgSpeed}</div>
            <div className="text-xs text-zinc-500">km/h avg</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-zinc-50 rounded-lg p-4">
            <div className="text-sm text-zinc-500 mb-1">Top Speed</div>
            <div className="text-xl font-bold tabular-nums">{results.topSpeed} km/h</div>
          </div>
          <div className="bg-zinc-50 rounded-lg p-4">
            <div className="text-sm text-zinc-500 mb-1">Distance</div>
            <div className="text-xl font-bold tabular-nums">{results.totalDistance.toFixed(1)} km</div>
          </div>
        </div>

        <div className="bg-zinc-50 rounded-lg p-4 mb-6">
          <div className="text-sm text-zinc-500 mb-1">Total Time</div>
          <div className="text-xl font-bold tabular-nums">{formatTime(results.totalTime)}</div>
        </div>

        <div className="text-sm text-zinc-500 mb-6">
          {results.stationCount} stations &middot; {results.totalKeystrokes} keystrokes &middot; {results.errors} errors
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => router.push(`/play?city=${results.cityId}&line=${results.lineId}`)}
            className="flex-1 py-3 px-4 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
          >
            Play Again
          </button>
          <button
            onClick={() => router.push('/select')}
            className="flex-1 py-3 px-4 bg-zinc-100 text-zinc-700 font-medium rounded-lg hover:bg-zinc-200 transition-colors"
          >
            Choose Line
          </button>
        </div>
      </div>
    </div>
  );
}

function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}
