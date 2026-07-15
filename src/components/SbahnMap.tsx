'use client';

import { Network, Line } from '@/data/types';
import { NetworkMap } from './NetworkMap';

interface SbahnMapProps {
  network: Network;
  line: Line;
  currentStationIndex: number;
  typedLength: number;
  zoom?: number;
}

export function SbahnMap({
  network,
  line,
  currentStationIndex,
  typedLength,
  zoom = 1.2,
}: SbahnMapProps) {
  return (
    <NetworkMap
      network={network}
      activeLine={line}
      currentStationIndex={currentStationIndex}
      typedLength={typedLength}
      zoom={zoom}
    />
  );
}
