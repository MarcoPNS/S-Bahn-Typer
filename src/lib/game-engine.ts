import { ResolvedStation } from '@/data/types';

/**
 * Current state of an active game session.
 */
export interface GameState {
  currentStationIndex: number;  // Index of the station currently being typed
  typedText: string;            // Text typed so far for current station
  errors: number;               // Number of incorrect keystrokes
  totalKeystrokes: number;      // Total keystrokes including corrections
  startTime: number | null;     // Game start timestamp (ms)
  endTime: number | null;       // Game end timestamp (ms)
  isComplete: boolean;          // Whether the game has finished
  stationTimes: number[];       // Timestamps when each station was completed
  totalCharsTyped: number;      // Total correct characters typed
}

/**
 * Final results of a completed game, used for display on results page.
 */
export interface GameResults {
  lineName: string;
  lineColor: string;
  cityId: string;
  lineId: string;
  totalTime: number;        // Duration in milliseconds
  wpm: number;              // Words per minute (chars / 5 / minutes)
  accuracy: number;         // Percentage of correct keystrokes
  avgSpeed: number;         // Average speed in km/h
  topSpeed: number;         // Peak speed in km/h
  totalDistance: number;    // Total route distance in km
  stationCount: number;     // Number of stations on the line
  stations: string[];       // Station names in travel order
  totalKeystrokes: number;
  errors: number;
  stationTimes: number[];
}

/**
 * Actions that can be dispatched to the game reducer.
 */
export type GameAction =
  | { type: 'START_GAME' }
  | { type: 'TYPE_CHAR'; char: string; isCorrect: boolean }
  | { type: 'DELETE_CHAR' }
  | { type: 'COMPLETE_STATION' }
  | { type: 'END_GAME' };

/**
 * Initial state for a new game session.
 */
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

/**
 * Reducer function that manages game state transitions.
 * Handles typing, corrections, station completion, and game flow.
 */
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

/**
 * Calculates typing speed in words per minute.
 * Uses standard WPM formula: (characters / 5) / minutes.
 * 
 * @param totalChars - Total number of characters typed
 * @param startTime - Game start timestamp in milliseconds
 * @param endTime - Optional end timestamp (defaults to now)
 * @returns WPM rounded to nearest integer
 */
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

/**
 * Calculates current WPM in real-time during gameplay.
 * Used for live speed display on the game screen.
 */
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

/**
 * Calculates typing accuracy as a percentage.
 * 
 * @param totalKeystrokes - Total number of keystrokes made
 * @param errors - Number of incorrect keystrokes
 * @returns Accuracy percentage (0-100), returns 100 if no keystrokes yet
 */
export function calculateAccuracy(
  totalKeystrokes: number,
  errors: number
): number {
  if (totalKeystrokes === 0) return 100;
  return Math.round(((totalKeystrokes - errors) / totalKeystrokes) * 100);
}

/**
 * Calculates average travel speed based on distance covered and time elapsed.
 * Converts typing progress into train speed (km/h).
 * 
 * @param stations - Array of stations with distance information
 * @param stationTimes - Timestamps when each station was completed
 * @param currentStationIndex - Current progress in the route
 * @param startTime - Game start timestamp
 * @returns Average speed in km/h, rounded to nearest integer
 */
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

/**
 * Calculates the maximum speed achieved between any two consecutive stations.
 * Identifies the fastest segment of the journey.
 * 
 * @param stations - Array of stations with distance information
 * @param stationTimes - Timestamps when each station was completed
 * @param startTime - Game start timestamp
 * @returns Top speed in km/h for the fastest segment
 */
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

/**
 * Sums up the total distance of all stations on a line.
 * 
 * @param stations - Array of stations with distance information
 * @returns Total distance in kilometers
 */
export function calculateTotalDistance(stations: ResolvedStation[]): number {
  return stations.reduce((sum, s) => sum + s.distanceKm, 0);
}

/**
 * Builds a complete game results object from the final game state.
 * Aggregates all statistics for display on the results page.
 */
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
    stations: stations.map((s) => s.station.name),
    totalKeystrokes: state.totalKeystrokes,
    errors: state.errors,
    stationTimes: state.stationTimes,
  };
}

/**
 * Checks if the typed text matches the target station name.
 * Case-insensitive comparison.
 * 
 * @param typedText - Text the user has typed
 * @param stationName - Target station name
 * @returns true if they match (ignoring case)
 */
export function checkStationComplete(
  typedText: string,
  stationName: string
): boolean {
  return typedText.toLowerCase() === stationName.toLowerCase();
}

/**
 * Determines the status of a character at a specific position.
 * Used for visual feedback in the typing interface.
 * 
 * @param typedText - Text typed so far
 * @param stationName - Target station name
 * @param index - Character position to check
 * @returns 'correct' if typed and matches, 'incorrect' if typed but wrong, 'pending' if not yet typed
 */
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
