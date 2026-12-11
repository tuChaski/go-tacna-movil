import type { PassengerUnit } from "../store/passengerFleet";

export type MapViewport = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
  width: number;
  height: number;
};

export type MicroCluster = { key: string; members: PassengerUnit[]; latitude: number; longitude: number };

/** Agrupa por distancia en pantalla; la posición GPS de cada unidad permanece intacta. */
export function clusterMicros(units: PassengerUnit[], viewport: MapViewport, threshold = 48): MicroCluster[] {
  if (!units.length) return [];
  const xScale = viewport.width / Math.max(viewport.longitudeDelta, 0.00001);
  const yScale = viewport.height / Math.max(viewport.latitudeDelta, 0.00001);
  const projected = units.map((unit) => ({
    x: (unit.lng - viewport.longitude) * xScale,
    y: (unit.lat - viewport.latitude) * yScale,
  }));
  const parent = units.map((_, index) => index);
  const find = (index: number): number => {
    while (parent[index] !== index) { parent[index] = parent[parent[index]]; index = parent[index]; }
    return index;
  };
  const union = (a: number, b: number) => {
    const rootA = find(a), rootB = find(b);
    if (rootA !== rootB) parent[rootB] = rootA;
  };
  const cells = new Map<string, number[]>();
  for (let index = 0; index < units.length; index++) {
    const point = projected[index];
    const cellX = Math.floor(point.x / threshold), cellY = Math.floor(point.y / threshold);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      for (const neighbor of cells.get(`${cellX + dx}:${cellY + dy}`) ?? []) {
        if (Math.hypot(point.x - projected[neighbor].x, point.y - projected[neighbor].y) < threshold)
          union(index, neighbor);
      }
    }
    const key = `${cellX}:${cellY}`;
    const cell = cells.get(key);
    if (cell) cell.push(index);
    else cells.set(key, [index]);
  }
  const groups = new Map<number, PassengerUnit[]>();
  for (let index = 0; index < units.length; index++) {
    const root = find(index);
    const members = groups.get(root);
    if (members) members.push(units[index]);
    else groups.set(root, [units[index]]);
  }
  return [...groups.values()].map((members) => ({
    key: members.map((unit) => unit.microId).sort((a, b) => a - b).join("-"),
    members,
    latitude: members.reduce((sum, unit) => sum + unit.lat, 0) / members.length,
    longitude: members.reduce((sum, unit) => sum + unit.lng, 0) / members.length,
  }));
}
