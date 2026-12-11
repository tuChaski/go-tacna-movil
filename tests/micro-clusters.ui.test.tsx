import { clusterMicros, type MapViewport } from "../src/utils/microClusters";
import type { PassengerUnit } from "../src/store/passengerFleet";

const viewport: MapViewport = {
  latitude: -18, longitude: -70, latitudeDelta: 0.01, longitudeDelta: 0.01,
  width: 1000, height: 1000,
};
const micro = (microId: number, lat = -18, lng = -70): PassengerUnit => ({
  microId, rutaId: 1, lat, lng, status: "moviendo", speed: 4, lastSeen: Date.now(),
});

test("una unidad conserva su posición real; dos y tres cercanas forman un grupo seleccionable", () => {
  const one = micro(1);
  expect(clusterMicros([one], viewport)[0]).toMatchObject({ key: "1", members: [one], latitude: one.lat });
  const units = [one, micro(2, -18.0001), micro(3, -18.0002)];
  const copy = JSON.stringify(units);
  const [group] = clusterMicros(units, viewport);
  expect(group.members.map((unit) => unit.microId)).toEqual([1, 2, 3]);
  expect(group.key).toBe("1-2-3");
  expect(JSON.stringify(units)).toBe(copy);
});

test("una concentración grande usa un solo indicador y cambia con zoom y movimiento", () => {
  const many = Array.from({ length: 12 }, (_, index) => micro(index + 1, -18 - index * 0.00001));
  expect(clusterMicros(many, viewport)).toHaveLength(1);
  const close = { ...viewport, latitudeDelta: 0.0001, longitudeDelta: 0.0001 };
  expect(clusterMicros(many, close).length).toBeGreaterThan(1);
  const moved = [micro(1), micro(2, -18.0001), micro(3, -18.002)];
  expect(clusterMicros(moved, viewport).map((group) => group.members.length)).toEqual([2, 1]);
});
