'use client';

import { useRef, useEffect } from 'react';
import { ResolvedStation } from '@/data/types';
import { getCurrentChar } from '@/lib/game-engine';

interface StationInputProps {
  station: ResolvedStation;
  typedText: string;
  onType: (char: string) => void;
  onDelete: () => void;
  previousStation?: ResolvedStation;
  nextStation?: ResolvedStation;
}

export function StationInput({
  station,
  typedText,
  onType,
  onDelete,
  previousStation,
  nextStation,
}: StationInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const name = station.station.name;

  useEffect(() => {
    inputRef.current?.focus();
  }, [station.station.id]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      onDelete();
    } else if (e.key.length === 1) {
      e.preventDefault();
      onType(e.key);
    }
  };

  return (
    <div className="flex items-center gap-4 w-full max-w-3xl">
      {previousStation && (
        <div className="flex items-center gap-2 text-sm text-zinc-500 min-w-[120px]">
          <span className="text-lg">&larr;</span>
          <div>
            <div className="text-xs text-zinc-400">Previous</div>
            <div className="font-medium">{previousStation.station.name}</div>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col items-center">
        <div className="sbahn-sign">
          <div className="station-target">
            {name.split('').map((char, index) => {
              const status = getCurrentChar(typedText, name, index);
              const isSpace = char === ' ';
              return (
                <span
                  key={index}
                  className={`char-glyph ${status} ${isSpace ? 'space' : ''}`}
                >
                  {index === typedText.length && (
                    <span className="typing-caret" />
                  )}
                  <span className="glyph-base">{isSpace ? '\u00A0' : char}</span>
                </span>
              );
            })}
          </div>
        </div>
        <input
          ref={inputRef}
          type="text"
          value=""
          onChange={() => {}}
          onKeyDown={handleKeyDown}
          className="opacity-0 absolute w-0 h-0"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label={`Type ${name}`}
        />
      </div>

      {nextStation && (
        <div className="flex items-center gap-2 text-sm text-zinc-500 min-w-[120px] justify-end">
          <div className="text-right">
            <div className="text-xs text-zinc-400">Next</div>
            <div className="font-medium">{nextStation.station.name}</div>
          </div>
          <span className="text-lg">&rarr;</span>
        </div>
      )}
    </div>
  );
}
