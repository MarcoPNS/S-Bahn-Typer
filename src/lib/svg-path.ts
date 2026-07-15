export interface Point {
  x: number;
  y: number;
}

export function interpolatePathPosition(
  pathElement: SVGPathElement,
  progress: number
): { point: Point; angle: number } {
  const totalLength = pathElement.getTotalLength();
  const targetLength = progress * totalLength;

  const point = pathElement.getPointAtLength(targetLength);
  const pointAhead = pathElement.getPointAtLength(
    Math.min(targetLength + 1, totalLength)
  );

  const angle =
    (Math.atan2(pointAhead.y - point.y, pointAhead.x - point.x) * 180) /
    Math.PI;

  return { point: { x: point.x, y: point.y }, angle };
}

export function getStationProgress(
  currentStationIndex: number,
  totalStations: number,
  typedLength: number,
  stationNameLength: number
): number {
  const stationProgress = stationNameLength > 0 ? typedLength / stationNameLength : 0;
  return (currentStationIndex + stationProgress) / totalStations;
}

export function polylineToPath(points: string): string {
  const coords = points.trim().split(/\s+/);
  if (coords.length === 0) return '';
  return 'M' + coords.join(' L');
}
