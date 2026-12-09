import type { MapCoordinate } from "./geo";

export interface VisualLine {
  id: number;
  code: string;
  color: string;
  coordinates: MapCoordinate[];
}

const latMeters = 111_320;
const lngMeters = latMeters * Math.cos((-18 * Math.PI) / 180);
const cellSize = 10;
const overlapMeters = 10;
type Vector = { x: number; y: number };
type Sample = Vector & { id: number; dx: number; dy: number };
const xy = (point: MapCoordinate): Vector => ({ x: point.longitude * lngMeters, y: point.latitude * latMeters });
const key = (x: number, y: number) => `${x},${y}`;
const cell = (value: number) => Math.floor(value / cellSize);

function direction(points: Vector[], index: number): Vector {
  let before = Math.max(0, index - 1), after = Math.min(points.length - 1, index + 1);
  while (before > 0 && points[before].x === points[index].x && points[before].y === points[index].y) before--;
  while (after < points.length - 1 && points[after].x === points[index].x && points[after].y === points[index].y) after++;
  const dx = points[after].x - points[before].x, dy = points[after].y - points[before].y;
  const length = Math.hypot(dx, dy);
  return length ? { x: dx / length, y: dy / length } : { x: 0, y: 0 };
}

/** Desplaza solo vértices que coinciden con otra línea de rumbo paralelo.
 * Las coordenadas originales y los cálculos de GPS/ETA no se modifican. */
export function separateSharedSegments(lines: VisualLine[], metersPerPixel: number): VisualLine[] {
  if (lines.length < 2) return lines;
  const projected = lines.map((line) => line.coordinates.map(xy));
  const index = new Map<string, Sample[]>();
  for (let r = 0; r < lines.length; r++) {
    const points = projected[r];
    for (let i = 1; i < points.length; i++) {
      const from = points[i - 1], to = points[i];
      const length = Math.hypot(to.x - from.x, to.y - from.y);
      if (!length) continue;
      const steps = Math.min(12, Math.max(1, Math.ceil(length / cellSize)));
      for (let step = 0; step <= steps; step++) {
        const fraction = step / steps;
        const x = from.x + (to.x - from.x) * fraction, y = from.y + (to.y - from.y) * fraction;
        const bucket = key(cell(x), cell(y));
        const samples = index.get(bucket) ?? [];
        samples.push({ x, y, id: lines[r].id, dx: (to.x - from.x) / length, dy: (to.y - from.y) / length });
        index.set(bucket, samples);
      }
    }
  }
  const spacing = Math.min(12, Math.max(0, metersPerPixel) * 6);
  return lines.map((line, r) => ({ ...line, coordinates: line.coordinates.map((point, i) => {
    const position = projected[r][i], tangent = direction(projected[r], i);
    if (!tangent.x && !tangent.y) return point;
    const nearby = new Set<number>([line.id]);
    const cx = cell(position.x), cy = cell(position.y);
    for (let x = cx - 1; x <= cx + 1; x++) for (let y = cy - 1; y <= cy + 1; y++) {
      for (const sample of index.get(key(x, y)) ?? []) {
        if (sample.id === line.id || nearby.has(sample.id)) continue;
        const distance = Math.hypot(sample.x - position.x, sample.y - position.y);
        if (distance <= overlapMeters && Math.abs(tangent.x * sample.dx + tangent.y * sample.dy) >= 0.8)
          nearby.add(sample.id);
      }
    }
    if (nearby.size < 2) return point;
    const ordered = [...nearby].sort((a, b) => a - b);
    const offset = (ordered.indexOf(line.id) - (ordered.length - 1) / 2) * spacing;
    const sign = tangent.x < 0 || (tangent.x === 0 && tangent.y < 0) ? -1 : 1;
    return {
      latitude: point.latitude + sign * tangent.x * offset / latMeters,
      longitude: point.longitude - sign * tangent.y * offset / lngMeters,
    };
  }) }));
}
