import { City } from './types';
import { berlin } from './berlin';
import { rheinRuhr } from './rhein-ruhr';

export const cities: City[] = [berlin, rheinRuhr];

export function getCityById(id: string): City | undefined {
  return cities.find(city => city.id === id);
}

export function getLineById(cityId: string, lineId: string) {
  const city = getCityById(cityId);
  return city?.lines.find(line => line.id === lineId);
}
