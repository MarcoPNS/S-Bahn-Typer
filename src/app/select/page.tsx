'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import { networks } from '@/data';
import { pickTextOn } from '@/lib/color';
import { NetworkPreview } from '@/components/NetworkPreview';

function parseLineNumber(lineId: string): number {
  const match = lineId.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

function SelectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedCity = searchParams.get('city');
  const city = networks.find((c) => c.id === selectedCity);

  const showCity = (cityId: string | null) => {
    if (cityId) {
      router.push(`/select?city=${cityId}`);
    } else {
      router.push('/select');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      <header className="bg-white border-b border-zinc-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <h1 className="text-xl font-bold">S-Bahn Typer</h1>
          {selectedCity ? (
            <button
              type="button"
              onClick={() => showCity(null)}
              className="text-sm text-zinc-600 hover:text-zinc-900 transition-colors"
            >
              &larr; All Networks
            </button>
          ) : (
            <Link
              href="/"
              className="text-sm text-zinc-600 hover:text-zinc-900 transition-colors"
            >
              &larr; Back
            </Link>
          )}
        </div>
      </header>

      <main id="main" className="flex-1 max-w-4xl mx-auto w-full px-6 py-12">
        {!selectedCity ? (
          <>
            <h2 className="text-2xl font-bold mb-2 text-balance">Choose a Network</h2>
            <p className="text-zinc-600 mb-8 text-pretty">
              Select an S-Bahn network to explore
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              {networks.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => showCity(c.id)}
                  className="group flex flex-col items-start gap-3 p-4 sm:p-6 bg-white rounded-xl border border-zinc-200 hover:border-zinc-300 hover:shadow-md active:shadow-md transition-[border-color,box-shadow] text-left min-w-0"
                >
                  <div className="flex w-full items-center gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-sbahn-green flex items-center justify-center text-white font-bold text-lg shrink-0">
                      S
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-base sm:text-lg group-hover:text-zinc-900 truncate">
                        S-Bahn {c.name}
                      </h3>
                      <p className="text-sm text-zinc-500">
                        {c.lines.length} {c.lines.length === 1 ? 'line' : 'lines'}
                      </p>
                    </div>
                  </div>
                  <NetworkPreview
                    network={c}
                    className="h-28 w-full rounded-lg bg-zinc-50"
                  />
                  <div className="flex gap-2 flex-wrap">
                    {[...c.lines]
                      .sort((a, b) => parseLineNumber(a.id) - parseLineNumber(b.id))
                      .map((line) => (
                        <span
                          key={line.id}
                          className="px-2 py-1 rounded text-xs font-medium"
                          style={{
                            backgroundColor: line.color,
                            color: pickTextOn(line.color),
                          }}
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
            <h2 className="text-2xl font-bold mb-2 text-balance">S-Bahn {city.name}</h2>
            <p className="text-zinc-600 mb-8 text-pretty">Choose a line to start typing</p>

            <div className="grid gap-4">
              {[...city.lines]
                .sort((a, b) => parseLineNumber(a.id) - parseLineNumber(b.id))
                .map((line) => (
                  <Link
                    key={line.id}
                    href={`/play?city=${city.id}&line=${line.id}`}
                    className="group flex items-center gap-3 sm:gap-4 p-4 sm:p-6 bg-white rounded-xl border border-zinc-200 hover:border-zinc-300 hover:shadow-md active:shadow-md transition-[border-color,box-shadow] text-left min-w-0"
                  >
                    <div
                      className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-bold text-lg shrink-0"
                      style={{
                        backgroundColor: line.color,
                        color: pickTextOn(line.color),
                      }}
                    >
                      S
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base sm:text-lg group-hover:text-zinc-900 truncate">
                        {line.name}
                      </h3>
                      <p className="text-sm text-zinc-500">
                        {line.stops.length} stations
                      </p>
                    </div>
                    <div
                      className="text-zinc-600 group-hover:text-zinc-900 transition-colors shrink-0"
                      aria-hidden="true"
                    >
                      &rarr;
                    </div>
                  </Link>
                ))}
            </div>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-bold mb-2 text-balance">Network Not Found</h2>
            <p className="text-zinc-600 mb-8 text-pretty">
              No S-Bahn network matches &ldquo;{selectedCity}&rdquo;.
            </p>
            <Link
              href="/select"
              className="inline-block px-4 py-2 bg-sbahn-green text-white rounded-lg hover:bg-sbahn-green-dark transition-colors"
            >
              Choose a Network
            </Link>
          </>
        )}
      </main>
    </div>
  );
}

export default function SelectPage() {
  return (
    <Suspense
      fallback={
        <main
          id="main"
          className="min-h-screen flex items-center justify-center bg-zinc-50"
        >
          <div className="text-center">
            <h1 className="text-xl font-bold mb-2">S-Bahn{"\u00A0"}Typer</h1>
            <p className="text-zinc-600">Loading networks…</p>
          </div>
        </main>
      }
    >
      <SelectContent />
    </Suspense>
  );
}
