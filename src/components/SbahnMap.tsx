'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import { Line, Station } from '@/data/types';
import { Train } from './Train';
import { interpolatePathPosition, getStationProgress } from '@/lib/svg-path';

interface SbahnMapProps {
  line: Line;
  currentStationIndex: number;
  typedLength: number;
  cameraTarget?: { x: number; y: number };
  zoom?: number;
}

export function SbahnMap({
  line,
  currentStationIndex,
  typedLength,
  cameraTarget,
  zoom = 1.2,
}: SbahnMapProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const [trainPos, setTrainPos] = useState({ x: line.stations[0].x, y: line.stations[0].y, angle: 0 });

  const updateTrainPosition = useCallback(() => {
    if (!pathRef.current) return;

    const progress = getStationProgress(
      currentStationIndex,
      line.stations.length,
      typedLength,
      line.stations[currentStationIndex]?.name.length || 0
    );

    const result = interpolatePathPosition(pathRef.current, progress);
    setTrainPos({ x: result.point.x, y: result.point.y, angle: result.angle });
  }, [currentStationIndex, line.stations, typedLength]);

  useEffect(() => {
    updateTrainPosition();
  }, [updateTrainPosition]);

  const target = cameraTarget || { x: trainPos.x, y: trainPos.y };
  const viewBoxWidth = 800;
  const viewBoxHeight = 600;
  const translateX = viewBoxWidth / 2 - target.x * zoom;
  const translateY = viewBoxHeight / 2 - target.y * zoom;

  return (
    <svg
      viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
      className="w-full h-full"
      aria-label={`${line.name} map`}
    >
      <g
        className="camera-world"
        style={{
          transform: `translate(${translateX}px, ${translateY}px) scale(${zoom})`,
          transition: 'transform 0.3s ease-out',
        }}
      >
        <path
          d={line.path}
          fill="none"
          stroke="#e5e5e5"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          ref={pathRef}
          d={line.path}
          fill="none"
          stroke={line.color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {line.stations.map((station, index) => (
          <StationMarker
            key={station.id}
            station={station}
            isActive={index === currentStationIndex}
            isCompleted={index < currentStationIndex}
            lineColor={line.color}
          />
        ))}

        <Train x={trainPos.x} y={trainPos.y} angle={trainPos.angle} color={line.color} />
      </g>
    </svg>
  );
}

function StationMarker({
  station,
  isActive,
  isCompleted,
  lineColor,
}: {
  station: Station;
  isActive: boolean;
  isCompleted: boolean;
  lineColor: string;
}) {
  const radius = isActive ? 10 : 6;
  const fillColor = isCompleted ? lineColor : '#fff';
  const strokeColor = lineColor;

  return (
    <g
      className={`geo-station ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
      transform={`translate(${station.x} ${station.y})`}
    >
      <circle
        r={radius}
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth="2.5"
      />
      <text
        x={station.x > 400 ? 14 : -14}
        y={4}
        textAnchor={station.x > 400 ? 'start' : 'end'}
        fontSize="11"
        fontWeight={isActive ? '700' : '500'}
        fill={isActive ? lineColor : '#333'}
        fontFamily="system-ui, sans-serif"
      >
        {station.name}
      </text>
    </g>
  );
}
