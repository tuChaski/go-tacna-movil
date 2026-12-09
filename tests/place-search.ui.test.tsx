import { act, fireEvent, render, screen } from "@testing-library/react-native";
import TripPlannerScreen from "../src/app/trip-planner";
import { searchPlaces } from "../src/features/passenger/services/placeSearch";

jest.mock("expo-router", () => ({ router: { replace: jest.fn(), push: jest.fn() }, useIsFocused: () => true }));
jest.mock("expo-location", () => ({ getForegroundPermissionsAsync: jest.fn(), reverseGeocodeAsync: jest.fn() }));
jest.mock("../src/features/auth/components/AccountActions", () => ({ AccountActions: () => null }));
jest.mock("../src/features/passenger/components/TripPlannerMap", () => ({ TripPlannerMap: () => null }));
jest.mock("../src/features/passenger/services/placeSearch", () => ({ searchPlaces: jest.fn() }));

test("muestra sugerencias al escribir y deja elegir un lugar sin lupa", async () => {
  jest.mocked(searchPlaces).mockResolvedValue([{ id: "1", title: "Plaza Zela", detail: "Tacna",
    point: { lat: -18.014, lng: -70.253 }, distanceMeters: 1200 }]);
  await render(<TripPlannerScreen />);
  await fireEvent(screen.getByLabelText("Hasta"), "focus");
  await fireEvent.changeText(screen.getByLabelText("Hasta"), "plaza");
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 750)); });
  expect(screen.getByRole("button", { name: "Elegir Plaza Zela" })).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Elegir Plaza Zela" }));
  expect(screen.getByLabelText("Hasta").props.value).toBe("Plaza Zela");
  expect(screen.getByRole("button", { name: "Elegir origen en el mapa" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Elegir destino en el mapa" })).toBeTruthy();
});
