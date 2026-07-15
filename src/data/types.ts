export interface Station {
  id: string;
  name: string;
  x: number;
  y: number;
  distanceKm: number;
}

export interface Line {
  id: string;
  name: string;
  color: string;
  stations: Station[];
  path: string;
}

export interface City {
  id: string;
  name: string;
  lines: Line[];
}
