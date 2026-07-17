'use client';

import { useState, useRef } from 'react';
import { Network, Line, NetworkStation } from '@/data/types';
import { getNetworkById } from '@/data';

export default function DebugPage() {
  const [networkId, setNetworkId] = useState('rhein-ruhr');
  const [draggingStationId, setDraggingStationId] = useState<string | null>(null);
  const [hoveredStationId, setHoveredStationId] = useState<string | null>(null);
  const [updatedStations, setUpdatedStations] = useState<Map<string, { x: number; y: number }>>(new Map());
  const [copied, setCopied] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const network = getNetworkById(networkId);

  const handleStationMouseDown = (e: React.MouseEvent, stationId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingStationId(stationId);
    setHoveredStationId(stationId);
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!draggingStationId || !svgRef.current) return;
    
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    
    const svgP = pt.matrixTransform(svg.getScreenCTM()?.inverse());
    
    setUpdatedStations(prev => {
      const newMap = new Map(prev);
      newMap.set(draggingStationId, { x: svgP.x, y: svgP.y });
      return newMap;
    });
  };

  const handleMouseUp = () => {
    setDraggingStationId(null);
  };

  const handleStationClick = (stationId: string) => {
    if (!draggingStationId) {
      setHoveredStationId(hoveredStationId === stationId ? null : stationId);
    }
  };

  const getStationPosition = (station: NetworkStation) => {
    const updated = updatedStations.get(station.id);
    return updated ? { x: updated.x, y: updated.y } : { x: station.x, y: station.y };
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
  };

  if (!network) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-4">Network not found</h1>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-none">
      <div className="mb-4 flex items-center gap-4 flex-wrap">
        <h1 className="text-2xl font-bold">Debug Mode - {network.name}</h1>
        <select
          value={networkId}
          onChange={(e) => {
            setNetworkId(e.target.value);
            resetPositions();
          }}
          className="px-3 py-2 border rounded"
        >
          <option value="rhein-ruhr">Rhein-Ruhr</option>
          <option value="berlin">Berlin</option>
        </select>
        <button
          onClick={resetPositions}
          className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          Reset
        </button>
        <button
          onClick={copyToClipboard}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          {copied ? 'Copied!' : 'Copy Stations'}
        </button>
      </div>
      
      <div className="mb-4 text-sm text-gray-600">
        <p>• Hover over stations to see their names</p>
        <p>• Drag stations to reposition them</p>
        <p>• Click "Copy Stations" to copy the updated coordinates</p>
        {updatedStations.size > 0 && (
          <p className="text-orange-600 font-semibold">• {updatedStations.size} station(s) moved</p>
        )}
      </div>

      <div className="overflow-auto border-2 border-gray-300 bg-gray-50" style={{ maxHeight: '80vh' }}>
        <svg
          ref={svgRef}
          viewBox="-100 -100 1700 1100"
          className="w-full h-auto"
          style={{ 
            minWidth: '1200px',
            minHeight: '800px',
            cursor: draggingStationId ? 'grabbing' : 'default'
          }}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Render all lines */}
          {network.lines.map(line => (
            <g key={line.id}>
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
                onMouseDown={(e) => handleStationMouseDown(e, station.id)}
                onClick={() => handleStationClick(station.id)}
                onMouseEnter={() => !draggingStationId && setHoveredStationId(station.id)}
                onMouseLeave={() => !draggingStationId && setHoveredStationId(null)}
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
    </div>
  );
}
