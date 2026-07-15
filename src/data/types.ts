export interface NetworkStation {
  id: string;
  name: string;
  x: number;
  y: number;
  type: 'main' | 'regular';
}

export interface LineStop {
  stationId: string;
  distanceKm: number;
}

export interface Line {
  id: string;
  name: string;
  color: string;
  stops: LineStop[];
}

export interface Network {
  id: string;
  name: string;
  stations: NetworkStation[];
  lines: Line[];
}

export interface ResolvedStation {
  station: NetworkStation;
  distanceKm: number;
}
