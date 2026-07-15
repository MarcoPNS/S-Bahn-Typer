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

function computeTrainPosition(
  resolvedStations: { station: NetworkStation }[],
  currentStationIndex: number,
  typedLength: number
): { x: number; y: number; angle: number } {
  if (resolvedStations.length === 0) return { x: 0, y: 0, angle: 0 };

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

  const exactSegment = progress * totalSegments;
  const segIndex = Math.min(Math.floor(exactSegment), totalSegments - 1);
  const segProgress = exactSegment - segIndex;

  const from = resolvedStations[segIndex].station;
  const to = resolvedStations[segIndex + 1].station;

  const x = from.x + (to.x - from.x) * segProgress;
  const y = from.y + (to.y - from.y) * segProgress;
  const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;

  return { x, y, angle };
}

export function NetworkMap({
  network,
  activeLine,
  currentStationIndex,
  typedLength,
  zoom = 1.2,
}: NetworkMapProps) {
  const resolvedStations = useMemo(
    () => resolveStations(network, activeLine),
    [network, activeLine]
  );

  const trainPos = computeTrainPosition(resolvedStations, currentStationIndex, typedLength);

  const target = { x: trainPos.x, y: trainPos.y };
  const viewBoxWidth = 900;
  const viewBoxHeight = 850;
  const translateX = viewBoxWidth / 2 - target.x * zoom;
  const translateY = viewBoxHeight / 2 - target.y * zoom;

  const allStationIds = useMemo(() => {
    const ids = new Set<string>();
    for (const line of network.lines) {
      for (const stop of line.stops) {
        ids.add(stop.stationId);
      }
    }
    return ids;
  }, [network.lines]);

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
  const baseRadius = station.type === 'main' ? 6 : 4;
  const radius = isCurrent ? baseRadius + 3 : baseRadius;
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
      <circle
        r={radius}
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />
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
