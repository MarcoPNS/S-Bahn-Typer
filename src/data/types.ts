/**
 * Represents a single station in the S-Bahn network.
 * Stations are defined once per network and can be shared across multiple lines.
 */
export interface NetworkStation {
  id: string;           // Unique identifier (e.g., 'dortmund-hbf')
  name: string;         // Display name (e.g., 'Dortmund Hbf')
  x: number;            // X coordinate for map rendering
  y: number;            // Y coordinate for map rendering
  type: 'main' | 'regular'; // Station importance for visual styling
}

/**
 * Represents a stop on a specific line, linking a station to its position in the route.
 */
export interface LineStop {
  stationId: string;    // Reference to NetworkStation.id
  distanceKm: number;   // Distance from previous station in kilometers
}

/**
 * Represents an S-Bahn line with its route and visual properties.
 */
export interface Line {
  id: string;           // Line identifier (e.g., 's1', 's8')
  name: string;         // Display name (e.g., 'S1 Dortmund – Solingen')
  color: string;        // Hex color code for rendering
  stops: LineStop[];    // Ordered list of stops on this line
}

/**
 * Represents a complete S-Bahn network (e.g., Rhein-Ruhr, Berlin).
 */
export interface Network {
  id: string;           // Network identifier (e.g., 'rhein-ruhr', 'berlin')
  name: string;         // Display name (e.g., 'Rhein-Ruhr')
  stations: NetworkStation[]; // All stations in this network
  lines: Line[];        // All lines in this network
}

/**
 * Helper type that combines a station with its distance information.
 * Used internally to resolve line stops to actual station data.
 */
export interface ResolvedStation {
  station: NetworkStation;
  distanceKm: number;
}
