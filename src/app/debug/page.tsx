'use client';

import { useState, useRef, useCallback } from 'react';
import { NetworkStation } from '@/data/types';
import { getNetworkById } from '@/data';

const NUDGE_STEP = 4;

export default function DebugPage() {
  const [networkId, setNetworkId] = useState('rhein-ruhr');
  const [draggingStationId, setDraggingStationId] = useState<string | null>(null);
  const [hoveredStationId, setHoveredStationId] = useState<string | null>(null);
  const [updatedStations, setUpdatedStations] = useState<Map<string, { x: number; y: number }>>(new Map());
  const [copied, setCopied] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const network = getNetworkById(networkId);

  const getStationPosition = (station: NetworkStation) => {
    const updated = updatedStations.get(station.id);
    return updated ? { x: updated.x, y: updated.y } : { x: station.x, y: station.y };
  };

  const toSvgPoint = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    return pt.matrixTransform(svg.getScreenCTM()?.inverse());
  }, []);

  // Pointer events cover mouse, touch and pen through a single code path.
  const handleStationPointerDown = (e: React.PointerEvent, stationId: string) => {
    e.preventDefault();
    e.stopPropagation();
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setDraggingStationId(stationId);
    setHoveredStationId(stationId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingStationId) return;
    const svgP = toSvgPoint(e.clientX, e.clientY);
    if (!svgP) return;

    setUpdatedStations((prev) => {
      const newMap = new Map(prev);
      newMap.set(draggingStationId, { x: svgP.x, y: svgP.y });
      return newMap;
    });
  };

  const handlePointerUp = () => {
    setDraggingStationId(null);
  };

  const handleStationClick = (stationId: string) => {
    if (!draggingStationId) {
      setHoveredStationId(hoveredStationId === stationId ? null : stationId);
    }
  };

  /** Keyboard equivalent of dragging: arrow keys nudge the focused station. */
  const handleStationKeyDown = (e: React.KeyboardEvent, stationId: string) => {
    const deltas: Record<string, [number, number]> = {
      ArrowLeft: [-NUDGE_STEP, 0],
      ArrowRight: [NUDGE_STEP, 0],
      ArrowUp: [0, -NUDGE_STEP],
      ArrowDown: [0, NUDGE_STEP],
    };
    const delta = deltas[e.key];
    if (!delta) return;

    e.preventDefault();
    const station = network?.stations.find((s) => s.id === stationId);
    if (!station) return;
    const current = getStationPosition(station);

    setUpdatedStations((prev) => {
      const newMap = new Map(prev);
      newMap.set(stationId, {
        x: current.x + delta[0],
        y: current.y + delta[1],
      });
      return newMap;
    });
    setHoveredStationId(stationId);
  };

  const generateStationsArray = () => {
    if (!network) return '';
    
    const allStations = network.stations.map(station => {
      const updated = updatedStations.get(station.id);
      const x = updated ? updated.x : station.x;
      const y = updated ? updated.y : station.y;
      
      return `    { id: '${station.id}', name: '${station.name}', x: ${Math.round(x)}, y: ${Math.round(y)}, type: '${station.type}' },`;
    });
    
    return `[\n${allStations.join('\n')}\n]`;
  };

  const copyToClipboard = async () => {
    const text = generateStationsArray();
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const resetPositions = () => {
    setUpdatedStations(new Map());
    setDraggingStationId(null);
    setHoveredStationId(null);
    setConfirmingReset(false);
  };

  if (!network) {
    return (
      <main id="main" className="p-8">
        <h1 className="text-2xl font-bold mb-4">Network Not Found</h1>
      </main>
    );
  }

  return (
    <main id="main" className="p-8 max-w-none">
      <div className="mb-4 flex items-center gap-4 flex-wrap">
        <h1 className="text-2xl font-bold">Debug mode: {network.name}</h1>
        <div className="flex items-center gap-2">
          <label htmlFor="network-select" className="text-sm text-zinc-600">
            Network
          </label>
          <select
            id="network-select"
            value={networkId}
            onChange={(e) => {
              setNetworkId(e.target.value);
              resetPositions();
            }}
            className="px-3 py-2 border border-zinc-300 rounded bg-white text-zinc-900"
          >
            <option value="rhein-ruhr">Rhein-Ruhr</option>
            <option value="berlin">Berlin</option>
          </select>
        </div>
        {confirmingReset ? (
          <div className="flex items-center gap-2" role="group" aria-label="Confirm reset">
            <span className="text-sm text-zinc-700">Discard all moved stations?</span>
            <button
              type="button"
              onClick={resetPositions}
              className="px-4 py-2 bg-sbahn-red text-white rounded hover:bg-red-900 transition-colors"
            >
              Discard Changes
            </button>
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="px-4 py-2 bg-zinc-100 text-zinc-700 rounded hover:bg-zinc-200 transition-colors"
            >
              Keep Changes
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="px-4 py-2 bg-zinc-500 text-white rounded hover:bg-zinc-600 transition-colors"
          >
            Reset
          </button>
        )}
        <button
          type="button"
          onClick={copyToClipboard}
          className="px-4 py-2 bg-sbahn-green text-white rounded hover:bg-sbahn-green-dark transition-colors"
        >
          Copy Stations
        </button>
        <span aria-live="polite" aria-atomic="true" className="text-sm text-zinc-600">
          {copied ? 'Copied to clipboard' : ''}
        </span>
      </div>

      <div className="mb-4 text-sm text-zinc-600">
        <p>• Hover over stations to see their names</p>
        <p>• Drag stations to reposition them</p>
        <p>• Focus a station and use the arrow keys to nudge it</p>
        <p>• Click &quot;Copy Stations&quot; to copy the updated coordinates</p>
        {updatedStations.size > 0 && (
          <p className="text-sbahn-red font-semibold">• {updatedStations.size} station(s) moved</p>
        )}
      </div>

      <div className="overflow-auto border-2 border-zinc-300 bg-zinc-50" style={{ maxHeight: '80vh' }}>
        <svg
          ref={svgRef}
          viewBox="-100 -100 1700 1100"
          className="w-full h-auto"
          style={{
            minWidth: '1200px',
            minHeight: '800px',
            cursor: draggingStationId ? 'grabbing' : 'default',
            touchAction: 'none',
          }}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {/* Render all lines */}
          {network.lines.map(line => (
            <g key={line.id} aria-hidden="true">
              {/* Render line path */}
              <polyline
                points={line.stops
                  .map(stop => {
                    const station = network.stations.find(s => s.id === stop.stationId);
                    if (!station) return '';
                    const pos = getStationPosition(station);
                    return `${pos.x},${pos.y}`;
                  })
                  .join(' ')}
                fill="none"
                stroke={line.color}
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.6"
              />
              
              {/* Line label */}
              {line.stops.length > 0 && (() => {
                const firstStop = line.stops[0];
                const station = network.stations.find(s => s.id === firstStop.stationId);
                if (!station) return null;
                const pos = getStationPosition(station);
                return (
                  <text
                    x={pos.x}
                    y={pos.y - 20}
                    fontSize="16"
                    fontWeight="bold"
                    fill={line.color}
                    stroke="#ffffff"
                    strokeWidth="3"
                    paintOrder="stroke"
                  >
                    {line.name}
                  </text>
                );
              })()}
            </g>
          ))}

          {/* Render all stations */}
          {network.stations.map(station => {
            const line = network.lines.find(l => 
              l.stops.some(stop => stop.stationId === station.id)
            );
            if (!line) return null;

            const pos = getStationPosition(station);
            const isDragging = draggingStationId === station.id;
            const isHovered = hoveredStationId === station.id;

            return (
              <g
                key={station.id}
                transform={`translate(${pos.x} ${pos.y})`}
                role="button"
                tabIndex={0}
                aria-label={`${station.name}. Use arrow keys to move.`}
                onPointerDown={(e) => handleStationPointerDown(e, station.id)}
                onClick={() => handleStationClick(station.id)}
                onKeyDown={(e) => handleStationKeyDown(e, station.id)}
                onFocus={() => setHoveredStationId(station.id)}
                onBlur={() => setHoveredStationId(null)}
                onPointerEnter={() => !draggingStationId && setHoveredStationId(station.id)}
                onPointerLeave={() => !draggingStationId && setHoveredStationId(null)}
                style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
              >
                <circle
                  r={isDragging || isHovered ? 12 : 8}
                  fill={isDragging ? '#ff0000' : isHovered ? '#ff6600' : line.color}
                  stroke={isDragging || isHovered ? '#ffffff' : '#000000'}
                  strokeWidth={isDragging || isHovered ? 3 : 2}
                />
                {(isHovered || isDragging) && (
                  <text
                    x="15"
                    y="5"
                    fontSize="14"
                    fontWeight="bold"
                    fill="#000000"
                    stroke="#ffffff"
                    strokeWidth="3"
                    paintOrder="stroke"
                  >
                    {station.name}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </main>
  );
}
