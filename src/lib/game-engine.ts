import { ResolvedStation } from '@/data/types';

export interface GameState {
  currentStationIndex: number;
  typedText: string;
  errors: number;
  totalKeystrokes: number;
  startTime: number | null;
  endTime: number | null;
  isComplete: boolean;
  stationTimes: number[];
  totalCharsTyped: number;
}

export interface GameResults {
  lineName: string;
  lineColor: string;
  cityId: string;
  lineId: string;
  totalTime: number;
  wpm: number;
  accuracy: number;
  avgSpeed: number;
  topSpeed: number;
  totalDistance: number;
  stationCount: number;
  totalKeystrokes: number;
  errors: number;
  stationTimes: number[];
}

export type GameAction =
  | { type: 'START_GAME' }
  | { type: 'TYPE_CHAR'; char: string; isCorrect: boolean }
  | { type: 'DELETE_CHAR' }
  | { type: 'COMPLETE_STATION' }
  | { type: 'END_GAME' };

export const initialState: GameState = {
  currentStationIndex: 0,
  typedText: '',
  errors: 0,
  totalKeystrokes: 0,
  startTime: null,
  endTime: null,
  isComplete: false,
  stationTimes: [],
  totalCharsTyped: 0,
};

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME':
      return {
        ...initialState,
        startTime: Date.now(),
      };

    case 'TYPE_CHAR': {
      return {
        ...state,
        typedText: state.typedText + action.char,
        totalKeystrokes: state.totalKeystrokes + 1,
        totalCharsTyped: state.totalCharsTyped + 1,
        errors: action.isCorrect ? state.errors : state.errors + 1,
      };
    }

    case 'DELETE_CHAR':
      return {
        ...state,
        typedText: state.typedText.slice(0, -1),
      };

    case 'COMPLETE_STATION': {
      const now = Date.now();
      return {
        ...state,
        currentStationIndex: state.currentStationIndex + 1,
        typedText: '',
        stationTimes: [...state.stationTimes, now],
      };
    }

    case 'END_GAME':
      return {
        ...state,
        endTime: Date.now(),
        isComplete: true,
      };

    default:
      return state;
  }
}

export function calculateWPM(
  totalChars: number,
  startTime: number | null,
  endTime?: number | null
): number {
  if (!startTime) return 0;
  const end = endTime || Date.now();
  const elapsedMinutes = (end - startTime) / 1000 / 60;
  if (elapsedMinutes === 0) return 0;
  const words = totalChars / 5;
  return Math.round(words / elapsedMinutes);
}

export function calculateLiveWPM(
  typedText: string,
  startTime: number | null
): number {
  if (!startTime) return 0;
  const elapsedMinutes = (Date.now() - startTime) / 1000 / 60;
  if (elapsedMinutes === 0) return 0;
  const words = typedText.length / 5;
  return Math.round(words / elapsedMinutes);
}

export function calculateAccuracy(
  totalKeystrokes: number,
  errors: number
): number {
  if (totalKeystrokes === 0) return 100;
  return Math.round(((totalKeystrokes - errors) / totalKeystrokes) * 100);
}

export function calculateSpeed(
  stations: ResolvedStation[],
  stationTimes: number[],
  currentStationIndex: number,
  startTime: number | null
): number {
  if (!startTime || currentStationIndex === 0) return 0;

  let totalDistance = 0;
  for (let i = 0; i < currentStationIndex; i++) {
    totalDistance += stations[i].distanceKm;
  }

  const lastTime = stationTimes[stationTimes.length - 1] || Date.now();
  const elapsedHours = (lastTime - startTime) / 1000 / 60 / 60;

  if (elapsedHours === 0) return 0;
  return Math.round(totalDistance / elapsedHours);
}

export function calculateTopSpeed(
  stations: ResolvedStation[],
  stationTimes: number[],
  startTime: number | null
): number {
  if (!startTime || stationTimes.length === 0) return 0;

  let topSpeed = 0;
  let prevTime = startTime;

  for (let i = 0; i < stationTimes.length; i++) {
    const elapsedHours = (stationTimes[i] - prevTime) / 1000 / 60 / 60;
    if (elapsedHours > 0) {
      const speed = stations[i].distanceKm / elapsedHours;
      if (speed > topSpeed) topSpeed = speed;
    }
    prevTime = stationTimes[i];
  }

  return Math.round(topSpeed);
}

export function calculateTotalDistance(stations: ResolvedStation[]): number {
  return stations.reduce((sum, s) => sum + s.distanceKm, 0);
}

export function buildResults(
  state: GameState,
  stations: ResolvedStation[],
  lineName: string,
  lineColor: string,
  cityId: string,
  lineId: string
): GameResults {
  const totalTime = (state.endTime || Date.now()) - (state.startTime || Date.now());

  return {
    lineName,
    lineColor,
    cityId,
    lineId,
    totalTime,
    wpm: calculateWPM(state.totalCharsTyped, state.startTime, state.endTime),
    accuracy: calculateAccuracy(state.totalKeystrokes, state.errors),
    avgSpeed: calculateSpeed(stations, state.stationTimes, stations.length, state.startTime),
    topSpeed: calculateTopSpeed(stations, state.stationTimes, state.startTime),
    totalDistance: calculateTotalDistance(stations),
    stationCount: stations.length,
    totalKeystrokes: state.totalKeystrokes,
    errors: state.errors,
    stationTimes: state.stationTimes,
  };
}

export function checkStationComplete(
  typedText: string,
  stationName: string
): boolean {
  return typedText.toLowerCase() === stationName.toLowerCase();
}

export function getCurrentChar(
  typedText: string,
  stationName: string,
  index: number
): 'correct' | 'incorrect' | 'pending' {
  if (index >= typedText.length) return 'pending';
  return typedText[index].toLowerCase() === stationName[index].toLowerCase()
    ? 'correct'
    : 'incorrect';
}
