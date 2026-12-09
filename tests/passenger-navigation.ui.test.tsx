import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { router } from "expo-router";
import * as Location from "expo-location";
import TripPlannerScreen from "../src/app/trip-planner";

jest.mock("expo-router", () => ({
  router: { replace: jest.fn(), push: jest.fn() },
  useIsFocused: () => true,
}));
jest.mock("expo-location", () => ({
  getForegroundPermissionsAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn(),
}));
jest.mock("../src/features/auth/components/AccountActions", () => ({ AccountActions: () => null }));
jest.mock("../src/features/passenger/components/TripPlannerMap", () => {
  const { Pressable, Text } = jest.requireActual("react-native");
  return { TripPlannerMap: ({ onPick }: { onPick: (point: { lat: number; lng: number }) => void }) =>
    <Pressable accessibilityRole="button" accessibilityLabel="Elegir punto" onPress={() => onPick({ lat: -18.014, lng: -70.253 })}>
      <Text>Mapa</Text>
    </Pressable>,
  };
});

test("el punto elegido actualiza Hasta y conserva las dos pestañas fijas", async () => {
  jest.mocked(Location.getForegroundPermissionsAsync).mockResolvedValue({ granted: true } as never);
  jest.mocked(Location.reverseGeocodeAsync).mockResolvedValue([{ formattedAddress: "Av. Bolognesi, Tacna" }] as never);
  await render(<TripPlannerScreen />);
  expect(screen.getByRole("tab", { name: "Cómo llegar" }).props.accessibilityState.selected).toBe(true);
  expect(screen.getByRole("tab", { name: "Ver rutas" })).toBeTruthy();
  await fireEvent(screen.getByLabelText("Hasta"), "focus");
  await fireEvent.press(screen.getByRole("button", { name: "Elegir en el mapa" }));
  await fireEvent.press(screen.getByRole("button", { name: "Elegir punto" }));
  await waitFor(() => expect(screen.getByLabelText("Hasta").props.value).toBe("Av. Bolognesi, Tacna"));
  await fireEvent.press(screen.getByRole("tab", { name: "Ver rutas" }));
  expect(router.replace).toHaveBeenCalledWith("/passenger");
});
