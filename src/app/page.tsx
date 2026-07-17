'use client';

import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center px-6">
      <div className="max-w-lg w-full text-center">
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-green-600 rounded-full mb-6">
            <span className="text-white font-black text-5xl">S</span>
          </div>
          <h1 className="text-4xl font-bold mb-3">S-Bahn Typer</h1>
          <p className="text-lg text-zinc-500">
            Type your way through the German S-Bahn network
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 p-6 mb-6">
          <h2 className="font-semibold mb-4 text-left">How to play</h2>
          <ul className="text-left text-sm text-zinc-600 space-y-3">
            <li className="flex gap-3">
              <span className="text-green-600 font-bold">1.</span>
              <span>Choose a city and S-Bahn line</span>
            </li>
            <li className="flex gap-3">
              <span className="text-green-600 font-bold">2.</span>
              <span>Type each station name as fast as you can</span>
            </li>
            <li className="flex gap-3">
              <span className="text-green-600 font-bold">3.</span>
              <span>Watch the train travel along the route</span>
            </li>
            <li className="flex gap-3">
              <span className="text-green-600 font-bold">4.</span>
              <span>Complete the line and see your speed stats</span>
            </li>
          </ul>
        </div>

        <button
          onClick={() => router.push('/select')}
          className="w-full py-4 px-6 bg-green-600 text-white font-semibold text-lg rounded-xl hover:bg-green-700 transition-colors shadow-lg shadow-green-600/20"
        >
          Start Typing
        </button>

        <p className="text-xs text-zinc-400 mt-6">
          Disclaimer: This is just a little fun project. I&apos;m not affiliated with the Deutsche Bahn or any other public transportation providers.
        </p>
      </div>
    </div>
  );
}
