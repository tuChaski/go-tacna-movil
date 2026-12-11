import { act, renderHook } from "@testing-library/react-native";
import * as Location from "expo-location";
import { usePassengerLocation } from "../src/features/passenger/hooks/usePassengerLocation";

jest.mock("expo-location", () => ({
  Accuracy: { Balanced: 3 },
  getForegroundPermissionsAsync: jest.fn(),
  requestForegroundPermissionsAsync: jest.fn(),
  getLastKnownPositionAsync: jest.fn(),
  watchPositionAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

test("la ubicación observa cambios y descarta lecturas después de salir", async () => {
  jest.mocked(Location.getForegroundPermissionsAsync).mockResolvedValue({granted:true} as never);
  jest.mocked(Location.getLastKnownPositionAsync).mockResolvedValue(null);
  let observe!: (v: unknown) => void;
  const remove = jest.fn();
  jest.mocked(Location.watchPositionAsync).mockImplementation(async (_options, callback) => { observe = callback as never; return {remove} as never; });
  jest.mocked(Location.hasServicesEnabledAsync).mockResolvedValue(true);
  let finish!: (v: unknown) => void;
  jest.mocked(Location.getCurrentPositionAsync).mockImplementationOnce(() => new Promise(resolve => {finish=resolve as never;}));
  const {result}=await renderHook(usePassengerLocation);
  let pending!: Promise<void>;
  await act(async()=> {pending=result.current.locate();});
  await act(()=>result.current.reset());
  await act(async()=> {finish({timestamp:1,coords:{latitude:-18,longitude:-70,accuracy:20}});await pending;});
  expect(result.current.reference).toBeUndefined();
  expect(result.current.busy).toBe(false);
  jest.mocked(Location.getCurrentPositionAsync).mockResolvedValueOnce({timestamp:2,coords:{latitude:-18.01,longitude:-70.02,accuracy:15}} as never);
  await act(()=>result.current.locate());
  await act(async()=> { observe({timestamp:3,coords:{latitude:-18.011,longitude:-70.021,accuracy:12}}); });
  expect(result.current.reference).toEqual({lat:-18.011,lng:-70.021});
  result.current.reset();
  expect(remove).toHaveBeenCalled();
});
