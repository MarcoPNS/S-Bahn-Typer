import { Network } from '@/data/types';

interface NetworkPreviewProps {
  network: Network;
  className?: string;
}

/**
 * Miniature rendering of a whole network: every line drawn in its real color,
 * scaled to fit the available box. Purely visual — the chooser's job is to
 * show the artifact being chosen, which for this domain is the network itself.
 */
export function NetworkPreview({ network, className }: NetworkPreviewProps) {
  const used = network.stations.filter((station) =>
    network.lines.some((line) =>
      line.stops.some((stop) => stop.stationId === station.id)
    )
  );

  if (used.length === 0) return null;

  const minX = Math.min(...used.map((s) => s.x));
  const maxX = Math.max(...used.map((s) => s.x));
  const minY = Math.min(...used.map((s) => s.y));
  const maxY = Math.max(...used.map((s) => s.y));
  const pad = 8;
  const width = Math.max(maxX - minX, 1) + pad * 2;
  const height = Math.max(maxY - minY, 1) + pad * 2;
  const strokeWidth = Math.max(width, height) / 320;

  return (
    <svg
      viewBox={`${minX - pad} ${minY - pad} ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {network.lines.map((line) => (
        <polyline
          key={line.id}
          points={line.stops
            .map((stop) => {
              const station = network.stations.find(
                (s) => s.id === stop.stationId
              );
              return station ? `${station.x},${station.y}` : '';
            })
            .filter(Boolean)
            .join(' ')}
          fill="none"
          stroke={line.color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.9"
        />
      ))}
    </svg>
  );
}
