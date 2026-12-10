'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { Network, Line, NetworkStation } from '@/data/types';
import { resolveStations, buildLinePath } from '@/data';
import { Train } from './Train';
import { getStationProgress } from '@/lib/svg-path';

/**
 * Tracks the user's reduced-motion preference so decorative motion can be
 * swapped for a static equivalent. SVG SMIL animation cannot be disabled from
 * CSS, so the pulse has to be conditional at the component level.
 */
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false
  );
}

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

  // Camera follows the train by moving the viewBox window, which keeps the
  // world at its natural scale (no CSS transform on an SVG <g>).
  const viewBoxWidth = 900;
  const viewBoxHeight = 850;
  const scaledWidth = viewBoxWidth / zoom;
  const scaledHeight = viewBoxHeight / zoom;

  // Keep the camera inside the network bounds so termini are not stranded
  // in empty space. If the network is smaller than the viewport, center it.
  const bounds = useMemo(() => {
    const xs = network.stations.map((s) => s.x);
    const ys = network.stations.map((s) => s.y);
    return {
      minX: Math.min(...xs) - 80,
      maxX: Math.max(...xs) + 80,
      minY: Math.min(...ys) - 80,
      maxY: Math.max(...ys) + 80,
    };
  }, [network.stations]);

  const clamp = (value: number, min: number, max: number) =>
    min <= max ? Math.max(min, Math.min(value, max)) : (min + max) / 2;

  const viewBoxX = clamp(
    trainPos.x - scaledWidth / 2,
    bounds.minX,
    bounds.maxX - scaledWidth
  );
  const viewBoxY = clamp(
    trainPos.y - scaledHeight / 2,
    bounds.minY,
    bounds.maxY - scaledHeight
  );
  const viewBox = `${viewBoxX} ${viewBoxY} ${scaledWidth} ${scaledHeight}`;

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
  const reducedMotion = usePrefersReducedMotion();

  return (
    <svg
      viewBox={viewBox}
      className="w-full h-full"
      role="img"
      aria-label={`${activeLine.name} map`}
    >
      <g className="camera-world">
        {/* Render all lines in the network */}
        {network.lines.map((line) => {
          const lineResolved = resolveStations(network, line);
          const linePath = buildLinePath(lineResolved);
          const isActive = line.id === activeLine.id;

          return (
            <g key={line.id} aria-hidden="true">
              <path
                d={linePath}
                fill="none"
                stroke={line.color}
                strokeWidth={isActive ? 6 : 4}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={isActive ? 1 : 0.35}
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
                reducedMotion={reducedMotion}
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
  reducedMotion,
}: {
  station: NetworkStation;
  isActiveLine: boolean;
  isCurrent: boolean;
  isCompleted: boolean;
  lineColor: string;
  reducedMotion: boolean;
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
      aria-hidden="true"
      style={{ transition: 'opacity 0.3s ease' }}
    >
      {/* Station dot */}
      <circle
        r={radius}
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />
      
      {/* Current station marker: pulsing ring, or a static one when the user
          prefers reduced motion */}
      {isCurrent && (
        <circle
          r={radius + 4}
          fill="none"
          stroke={lineColor}
          strokeWidth="2"
          opacity="0.6"
        >
          {!reducedMotion && (
            <>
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
            </>
          )}
        </circle>
      )}
      
      {/* Station name label (only for active line or major stations) */}
      {(isActiveLine || station.type === 'main') && (
        <text
          x={radius + 9}
          y={0}
          textAnchor="start"
          fontSize={station.type === 'main' ? '12' : '11'}
          fontWeight={isCurrent ? '700' : station.type === 'main' ? '600' : '400'}
          fill={isCurrent ? lineColor : isActiveLine ? '#333' : '#999'}
          fontFamily="system-ui, sans-serif"
          stroke="white"
          strokeWidth="2.5"
          paintOrder="stroke"
          style={{
            transform: 'rotate(-45deg)',
            transformBox: 'fill-box',
            transformOrigin: 'center',
          }}
        >
          {station.name}
        </text>
      )}
    </g>
  );
}
