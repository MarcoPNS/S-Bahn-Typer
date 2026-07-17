import { Network, Line, ResolvedStation, NetworkStation } from './types';
import { berlin } from './berlin';
import { rheinRuhr } from './rhein-ruhr';

/**
 * All available S-Bahn networks in the game.
 * Add new networks here to make them available to players.
 */
export const networks: Network[] = [berlin, rheinRuhr];

/**
 * Retrieves a network by its unique identifier.
 * @param id - The network ID (e.g., 'rhein-ruhr', 'berlin')
 * @returns The network object or undefined if not found
 */
export function getNetworkById(id: string): Network | undefined {
  return networks.find(n => n.id === id);
}

/**
 * Retrieves a specific line from a network.
 * @param networkId - The network ID
 * @param lineId - The line ID within that network
 * @returns Object containing both the network and line, or undefined if either is not found
 */
export function getLineById(networkId: string, lineId: string): { network: Network; line: Line } | undefined {
  const network = getNetworkById(networkId);
  if (!network) return undefined;
  const line = network.lines.find(l => l.id === lineId);
  if (!line) return undefined;
  return { network, line };
}

/**
 * Converts a line's stops (which only contain station IDs and distances)
 * into fully resolved station objects with all their properties.
 * This is used throughout the game to access station coordinates and names.
 * 
 * @param network - The network containing all stations
 * @param line - The line whose stops should be resolved
 * @returns Array of resolved stations in the order they appear on the line
 */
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

/**
 * Builds an SVG path string from resolved stations.
 * Creates a polyline path connecting all stations in order.
 * 
 * @param resolvedStations - Array of stations with their coordinates
 * @returns SVG path string (e.g., "M100,200 L150,200 L200,250")
 */
export function buildLinePath(resolvedStations: ResolvedStation[]): string {
  if (resolvedStations.length === 0) return '';
  return resolvedStations
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${s.station.x},${s.station.y}`)
    .join(' ');
}
