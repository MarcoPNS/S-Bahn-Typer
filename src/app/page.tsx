'use client';

import Link from 'next/link';

export default function Home() {
  return (
    <main id="main" className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center px-6">
      <div className="max-w-lg w-full text-center">
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-sbahn-green rounded-full mb-6">
            <span className="text-white font-black text-5xl">S</span>
          </div>
          <h1 className="text-4xl font-bold mb-3 text-balance">S-Bahn Typer</h1>
          <p className="text-lg text-zinc-600 text-pretty">
            Type your way through the German S-Bahn network
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 p-6 mb-6 text-left">
          <h2 className="font-semibold mb-4 text-balance">How to Play</h2>
          <ul className="text-sm text-zinc-600 space-y-3">
            <li className="flex gap-3">
              <span className="text-sbahn-green font-bold">1.</span>
              <span>Choose a city and S-Bahn line</span>
            </li>
            <li className="flex gap-3">
              <span className="text-sbahn-green font-bold">2.</span>
              <span>Type each station name as fast as you can</span>
            </li>
            <li className="flex gap-3">
              <span className="text-sbahn-green font-bold">3.</span>
              <span>Watch the train travel along the route</span>
            </li>
            <li className="flex gap-3">
              <span className="text-sbahn-green font-bold">4.</span>
              <span>Complete the line and see your speed stats</span>
            </li>
          </ul>
        </div>

        <Link
          href="/select"
          className="block w-full py-4 px-6 bg-sbahn-green text-white font-semibold text-lg rounded-xl hover:bg-sbahn-green-dark active:bg-sbahn-green-dark transition-colors shadow-lg shadow-sbahn-green/25"
        >
          Start a Run
        </Link>

        <p className="text-xs text-zinc-600 mt-6 text-pretty">
          Disclaimer: This is just a little fun project. Not affiliated with the
          Deutsche Bahn or any other public transportation providers.
        </p>
      </div>
    </main>
  );
}
