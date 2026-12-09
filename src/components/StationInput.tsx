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
    // preventScroll keeps the viewport from jumping to the input on every
    // station change — the sign is already on screen.
    inputRef.current?.focus({ preventScroll: true });
  }, [station.station.id]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      onDelete();
    } else if (e.key.length === 1) {
      e.preventDefault();
      onType(e.key);
    }
  };

  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-2 sm:flex-row sm:items-center sm:gap-4">
      {previousStation && (
        <div className="hidden min-w-[120px] items-center gap-2 text-sm text-zinc-500 sm:flex">
          <span className="text-lg" aria-hidden="true">&larr;</span>
          <div className="min-w-0">
            <div className="text-xs text-zinc-500">Previous</div>
            <div className="truncate font-medium">{previousStation.station.name}</div>
          </div>
        </div>
      )}

      {(previousStation || nextStation) && (
        <div className="flex w-full items-center justify-between gap-4 text-xs text-zinc-500 sm:hidden">
          <span className="min-w-0 truncate">
            {previousStation ? `\u2190 ${previousStation.station.name}` : ''}
          </span>
          <span className="min-w-0 truncate text-right">
            {nextStation ? `${nextStation.station.name} \u2192` : ''}
          </span>
        </div>
      )}

      <div className="station-input-shell flex-1">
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
          name="station-input"
          defaultValue=""
          onKeyDown={handleKeyDown}
          className="sbahn-type-overlay"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label={`Type ${name}`}
        />
      </div>

      {nextStation && (
        <div className="hidden min-w-[120px] items-center justify-end gap-2 text-right text-sm text-zinc-500 sm:flex">
          <div className="min-w-0">
            <div className="text-xs text-zinc-500">Next</div>
            <div className="truncate font-medium">{nextStation.station.name}</div>
          </div>
          <span className="text-lg" aria-hidden="true">&rarr;</span>
        </div>
      )}
    </div>
  );
}
