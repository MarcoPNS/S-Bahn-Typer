import { Network, Line, ResolvedStation, NetworkStation } from './types';
import { berlin } from './berlin';
import { rheinRuhr } from './rhein-ruhr';

export const networks: Network[] = [berlin, rheinRuhr];

export function getNetworkById(id: string): Network | undefined {
  return networks.find(n => n.id === id);
}

export function getLineById(networkId: string, lineId: string): { network: Network; line: Line } | undefined {
  const network = getNetworkById(networkId);
  if (!network) return undefined;
  const line = network.lines.find(l => l.id === lineId);
  if (!line) return undefined;
  return { network, line };
}

export function resolveStations(network: Network, line: Line): ResolvedStation[] {
  const stationMap = new Map<string, NetworkStation>();
  for (const s of network.stations) {
    stationMap.set(s.id, s);
  }
  return line.stops
    .map(stop => {
      const station = stationMap.get(stop.stationId);
      if (!station) return null;
      return { station, distanceKm: stop.distanceKm };
    })
    .filter((s): s is ResolvedStation => s !== null);
}

export function buildLinePath(resolvedStations: ResolvedStation[]): string {
  if (resolvedStations.length === 0) return '';
  return resolvedStations
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${s.station.x},${s.station.y}`)
    .join(' ');
}
