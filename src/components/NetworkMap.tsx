'use client';

import { useMemo } from 'react';
import { Network, Line, NetworkStation } from '@/data/types';
import { resolveStations, buildLinePath } from '@/data';
import { Train } from './Train';
import { getStationProgress } from '@/lib/svg-path';

interface NetworkMapProps {
  network: Network;
  activeLine: Line;
  currentStationIndex: number;
  typedLength: number;
  zoom?: number;
}

/**
 * Computes the current position and orientation of the train on the map.
 * Uses linear interpolation between stations based on typing progress.
 * 
 * @param resolvedStations - Array of stations with their coordinates
 * @param currentStationIndex - Index of the station currently being typed
 * @param typedLength - Number of characters typed so far
 * @returns Object with x, y coordinates and rotation angle in degrees
 */
function computeTrainPosition(
  resolvedStations: { station: NetworkStation }[],
  currentStationIndex: number,
  typedLength: number
): { x: number; y: number; angle: number } {
  if (resolvedStations.length === 0) return { x: 0, y: 0, angle: 0 };

  // Calculate progress through the entire line (0.0 to 1.0)
  const progress = getStationProgress(
    currentStationIndex,
    resolvedStations.length,
    typedLength,
    resolvedStations[currentStationIndex]?.station.name.length || 0
  );

  const totalSegments = resolvedStations.length - 1;
  if (totalSegments <= 0) {
    const s = resolvedStations[0].station;
    return { x: s.x, y: s.y, angle: 0 };
  }

  // Find which segment we're on and interpolate position
  const exactSegment = progress * totalSegments;
  const segIndex = Math.min(Math.floor(exactSegment), totalSegments - 1);
  const segProgress = exactSegment - segIndex;

  const from = resolvedStations[segIndex].station;
  const to = resolvedStations[segIndex + 1].station;

  // Linear interpolation between two stations
  const x = from.x + (to.x - from.x) * segProgress;
  const y = from.y + (to.y - from.y) * segProgress;
  
  // Calculate rotation angle to point train in direction of travel
  const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;

  return { x, y, angle };
}

/**
 * Main network visualization component.
 * Renders all lines in the network with the active line highlighted.
 * Shows station dots with visual states (completed, current, upcoming).
 * Animates train position based on typing progress.
 */
export function NetworkMap({
  network,
  activeLine,
  currentStationIndex,
  typedLength,
  zoom = 1.2,
}: NetworkMapProps) {
  // Resolve station IDs to actual station objects
  const resolvedStations = useMemo(
    () => resolveStations(network, activeLine),
    [network, activeLine]
  );

  // Calculate train position
  const trainPos = computeTrainPosition(resolvedStations, currentStationIndex, typedLength);

  // Camera positioning to follow the train
  const target = { x: trainPos.x, y: trainPos.y };
  const viewBoxWidth = 900;
  const viewBoxHeight = 850;
  const translateX = viewBoxWidth / 2 - target.x * zoom;
  const translateY = viewBoxHeight / 2 - target.y * zoom;

  // Collect all station IDs across all lines for filtering
  const allStationIds = useMemo(() => {
    const ids = new Set<string>();
    for (const line of network.lines) {
      for (const stop of line.stops) {
        ids.add(stop.stationId);
      }
    }
    return ids;
  }, [network.lines]);

  // Collect station IDs for the active line only
  const activeStationIds = useMemo(() => {
    const ids = new Set<string>();
    for (const stop of activeLine.stops) {
      ids.add(stop.stationId);
    }
    return ids;
  }, [activeLine.stops]);

  const activeResolved = resolvedStations[currentStationIndex];

  return (
    <svg
      viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
      className="w-full h-full"
      aria-label={`${activeLine.name} map`}
    >
      <g
        className="camera-world"
        style={{
          transform: `translate(${translateX}px, ${translateY}px) scale(${zoom})`,
          transition: 'transform 0.3s ease-out',
        }}
      >
        {/* Render all lines in the network */}
        {network.lines.map((line) => {
          const lineResolved = resolveStations(network, line);
          const linePath = buildLinePath(lineResolved);
          const isActive = line.id === activeLine.id;

          return (
            <g key={line.id}>
              <path
                d={linePath}
                fill="none"
                stroke={line.color}
                strokeWidth={isActive ? 6 : 4}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={isActive ? 1 : 0.2}
                style={{ transition: 'opacity 0.3s ease' }}
              />
            </g>
          );
        })}

        {/* Render all stations with visual states */}
        {network.stations
          .filter((s) => allStationIds.has(s.id))
          .map((station) => {
            const isActiveLine = activeStationIds.has(station.id);
            const isCurrent =
              activeResolved?.station.id === station.id;
            const isCompleted =
              isActiveLine &&
              resolvedStations.findIndex(
                (rs) => rs.station.id === station.id
              ) < currentStationIndex;

            return (
              <StationDot
                key={station.id}
                station={station}
                isActiveLine={isActiveLine}
                isCurrent={isCurrent}
                isCompleted={isCompleted}
                lineColor={activeLine.color}
              />
            );
          })}

        {/* Render the train at its current position */}
        {trainPos.x !== 0 && (
          <Train
            x={trainPos.x}
            y={trainPos.y}
            angle={trainPos.angle}
            color={activeLine.color}
          />
        )}
      </g>
    </svg>
  );
}

/**
 * Individual station dot component.
 * Displays stations with different visual states:
 * - Current: Larger size with pulsing animation
 * - Completed: Filled with line color
 * - Upcoming: Hollow with light fill
 * - Other lines: Reduced opacity
 */
function StationDot({
  station,
  isActiveLine,
  isCurrent,
  isCompleted,
  lineColor,
}: {
  station: NetworkStation;
  isActiveLine: boolean;
  isCurrent: boolean;
  isCompleted: boolean;
  lineColor: string;
}) {
  // Base size depends on station type (major vs regular)
  const baseRadius = station.type === 'main' ? 6 : 4;
  const radius = isCurrent ? baseRadius + 3 : baseRadius;
  
  // Visual styling based on station state
  const fillColor = isCompleted
    ? lineColor
    : isCurrent
      ? '#fff'
      : isActiveLine
        ? '#fff'
        : '#ddd';
  const strokeColor = isActiveLine ? lineColor : '#999';
  const strokeWidth = isCurrent ? 3 : 2;
  const opacity = isActiveLine ? 1 : 0.35;

  return (
    <g
      transform={`translate(${station.x} ${station.y})`}
      opacity={opacity}
      style={{ transition: 'opacity 0.3s ease' }}
    >
      {/* Station dot */}
      <circle
        r={radius}
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />
      
      {/* Pulsing animation for current station */}
      {isCurrent && (
        <circle
          r={radius + 4}
          fill="none"
          stroke={lineColor}
          strokeWidth="2"
          opacity="0.6"
        >
          <animate
            attributeName="r"
            from={String(radius + 2)}
            to={String(radius + 10)}
            dur="1s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            from="0.6"
            to="0"
            dur="1s"
            repeatCount="indefinite"
          />
        </circle>
      )}
      
      {/* Station name label (only for active line or major stations) */}
      {(isActiveLine || station.type === 'main') && (
        <text
          x={radius + 9}
          y={0}
          textAnchor="start"
          fontSize={station.type === 'main' ? '11' : '9'}
          fontWeight={isCurrent ? '700' : station.type === 'main' ? '600' : '400'}
          fill={isCurrent ? lineColor : isActiveLine ? '#333' : '#999'}
          fontFamily="system-ui, sans-serif"
          stroke="white"
          strokeWidth="2.5"
          paintOrder="stroke"
          style={{ transform: 'rotate(-45deg)' }}
        >
          {station.name}
        </text>
      )}
    </g>
  );
}
