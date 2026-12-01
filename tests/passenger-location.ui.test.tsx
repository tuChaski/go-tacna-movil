import { act, renderHook } from "@testing-library/react-native";
import * as Location from "expo-location";
import { usePassengerLocation } from "../src/features/passenger/hooks/usePassengerLocation";

jest.mock("expo-location", () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

test("cambiar de línea invalida la ubicación pendiente y permite otra consulta", async () => {
  jest.mocked(Location.requestForegroundPermissionsAsync).mockResolvedValue({granted:true} as never);
  jest.mocked(Location.hasServicesEnabledAsync).mockResolvedValue(true);
  let finish!: (v: unknown) => void;
  jest.mocked(Location.getCurrentPositionAsync).mockImplementationOnce(() => new Promise(resolve => {finish=resolve as never;}));
  const {result}=await renderHook(usePassengerLocation);
  let pending!: Promise<void>;
  await act(async()=> {pending=result.current.locate();});
  await act(()=>result.current.reset());
  await act(async()=> {finish({coords:{latitude:-18,longitude:-70}});await pending;});
  expect(result.current.reference).toBeUndefined();
  expect(result.current.busy).toBe(false);
  jest.mocked(Location.getCurrentPositionAsync).mockResolvedValueOnce({coords:{latitude:-18.01,longitude:-70.02}} as never);
  await act(()=>result.current.locate());
  expect(result.current.reference).toEqual({lat:-18.01,lng:-70.02});
});
