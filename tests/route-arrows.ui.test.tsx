import { routeArrows, routeChevron } from "../src/utils/routeArrows";

test("las flechas siguen el orden del trazado y distinguen direcciones opuestas", () => {
  const east = [
    { latitude: -18.01, longitude: -70.25 },
    { latitude: -18.01, longitude: -70.24 },
  ];
  const forward = routeArrows(east, 2);
  const reverse = routeArrows([...east].reverse(), 2);
  expect(forward.length).toBeGreaterThan(0);
  expect(forward.length).toBeLessThanOrEqual(6);
  expect(forward[0].bearing).toBeCloseTo(90);
  expect(reverse[0].bearing).toBeCloseTo(270);
  expect(forward[0].coordinate.latitude).toBeCloseTo(east[0].latitude);
  expect(reverse[0].coordinate.latitude).toBeCloseTo(east[0].latitude);
  const chevron = routeChevron(forward[0], 2);
  expect(chevron).toHaveLength(3);
  expect(chevron[1]).toEqual(forward[0].coordinate);
  expect(chevron[1].longitude).toBeGreaterThan(chevron[0].longitude);
});
