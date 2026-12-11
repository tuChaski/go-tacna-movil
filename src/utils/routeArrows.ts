import type { MapCoordinate } from "./geo";

export interface RouteArrow {
  coordinate: MapCoordinate;
  bearing: number;
}

const METERS_LAT = 111_320;
const METERS_LNG = METERS_LAT * Math.cos((-18 * Math.PI) / 180);

/** Muestrea el trazado visual ordenado sin cambiar sus coordenadas originales. */
export function routeArrows(points: MapCoordinate[], metersPerPixel: number): RouteArrow[] {
  const segments: { start: MapCoordinate; end: MapCoordinate; length: number }[] = [];
  let total = 0;
  for (let index = 1; index < points.length; index++) {
    const start = points[index - 1], end = points[index];
    const length = Math.hypot((end.latitude - start.latitude) * METERS_LAT,
      (end.longitude - start.longitude) * METERS_LNG);
    if (length < 3) continue;
    segments.push({ start, end, length });
    total += length;
  }
  if (total < 100) return [];
  const separation = Math.max(180, Math.min(500, metersPerPixel * 160));
  const count = Math.min(6, Math.max(1, Math.floor(total / separation)));
  const arrows: RouteArrow[] = [];
  for (let index = 0; index < count; index++) {
    let remaining = total * (index + 0.5) / count;
    for (const segment of segments) {
      if (remaining > segment.length) { remaining -= segment.length; continue; }
      const fraction = remaining / segment.length;
      const north = (segment.end.latitude - segment.start.latitude) * METERS_LAT;
      const east = (segment.end.longitude - segment.start.longitude) * METERS_LNG;
      arrows.push({ coordinate: {
        latitude: segment.start.latitude + (segment.end.latitude - segment.start.latitude) * fraction,
        longitude: segment.start.longitude + (segment.end.longitude - segment.start.longitude) * fraction,
      }, bearing: (Math.atan2(east, north) * 180 / Math.PI + 360) % 360 });
      break;
    }
  }
  return arrows;
}

/** Un chevrón de tamaño visual estable, centrado en la geometría ya separada del mapa. */
export function routeChevron(arrow: RouteArrow, metersPerPixel: number): MapCoordinate[] {
  const radians = arrow.bearing * Math.PI / 180;
  const east = Math.sin(radians), north = Math.cos(radians);
  const back = Math.max(0.5, metersPerPixel) * 8;
  const wing = Math.max(0.5, metersPerPixel) * 4;
  const side = (sign: number): MapCoordinate => ({
    latitude: arrow.coordinate.latitude + (-north * back + east * wing * sign) / METERS_LAT,
    longitude: arrow.coordinate.longitude + (-east * back - north * wing * sign) / METERS_LNG,
  });
  return [side(1), arrow.coordinate, side(-1)];
}
