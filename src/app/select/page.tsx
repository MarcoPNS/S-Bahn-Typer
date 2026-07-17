'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { networks } from '@/data';

function parseLineNumber(lineId: string): number {
  const match = lineId.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

export default function SelectPage() {
  const router = useRouter();
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  const city = networks.find(c => c.id === selectedCity);

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      <header className="bg-white border-b border-zinc-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold">S-BAHN TYPER</h1>
          {selectedCity && (
            <button
              onClick={() => setSelectedCity(null)}
              className="text-sm text-zinc-500 hover:text-zinc-700"
            >
              &larr; All Networks
            </button>
          )}
          {!selectedCity && (
            <button
              onClick={() => router.push('/')}
              className="text-sm text-zinc-500 hover:text-zinc-700"
            >
              &larr; Back
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-12">
        {!selectedCity ? (
          <>
            <h2 className="text-2xl font-bold mb-2">Choose a Network</h2>
            <p className="text-zinc-500 mb-8">Select an S-Bahn network to explore</p>

            <div className="grid gap-4 md:grid-cols-2">
              {networks.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCity(c.id)}
                  className="group flex flex-col items-start gap-3 p-6 bg-white rounded-xl border border-zinc-200 hover:border-zinc-300 hover:shadow-md transition-all text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-green-600 flex items-center justify-center text-white font-bold text-lg shrink-0">
                      S
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg group-hover:text-zinc-900">
                        S-Bahn {c.name}
                      </h3>
                      <p className="text-sm text-zinc-500">
                        {c.lines.length} {c.lines.length === 1 ? 'line' : 'lines'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {[...c.lines].sort((a, b) => parseLineNumber(a.id) - parseLineNumber(b.id)).map((line) => (
                      <span
                        key={line.id}
                        className="px-2 py-1 rounded text-xs font-medium text-white"
                        style={{ backgroundColor: line.color }}
                      >
                        {line.id.toUpperCase()}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </>
        ) : city ? (
          <>
            <h2 className="text-2xl font-bold mb-2">S-Bahn {city.name}</h2>
            <p className="text-zinc-500 mb-8">Choose a line to start typing</p>

            <div className="grid gap-4">
              {[...city.lines].sort((a, b) => parseLineNumber(a.id) - parseLineNumber(b.id)).map((line) => (
                <button
                  key={line.id}
                  onClick={() => router.push(`/play?city=${city.id}&line=${line.id}`)}
                  className="group flex items-center gap-4 p-6 bg-white rounded-xl border border-zinc-200 hover:border-zinc-300 hover:shadow-md transition-all text-left"
                >
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0"
                    style={{ backgroundColor: line.color }}
                  >
                    S
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg group-hover:text-zinc-900">
                      {line.name}
                    </h3>
                    <p className="text-sm text-zinc-500">
                      {line.stops.length} stations
                    </p>
                  </div>
                  <div className="text-zinc-400 group-hover:text-zinc-600 transition-colors">
                    &rarr;
                  </div>
                </button>
              ))}
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
