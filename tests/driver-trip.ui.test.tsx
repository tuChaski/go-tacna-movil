import { fireEvent, render, screen, act, waitFor } from "@testing-library/react-native";
import { Alert, AppState } from "react-native";
import { LiveTripControls } from "../src/features/driver/components/LiveTripControls";
import { changeTrip, sendPosition } from "../src/features/driver/services/trip";
import {
  ensureLocation,
  watchDriverLocation,
} from "../src/services/location/driverLocation";

jest.mock("../src/features/driver/services/trip", () => ({
  changeTrip: jest.fn(),
  sendPosition: jest.fn(),
}));
jest.mock("../src/services/location/driverLocation", () => ({
  ensureLocation: jest.fn(),
  watchDriverLocation: jest.fn(),
}));
jest.mock("../src/features/auth/components/AccountActions", () => ({
  AccountActions: () => null,
}));
const success = {
  ok: true as const,
  data: { data: { success: true as const }, statusCode: 200 },
};
beforeEach(() => {
  jest.clearAllMocks();
  AppState.currentState = "active";
  jest.mocked(watchDriverLocation).mockResolvedValue({ remove: jest.fn() });
});

test("un cierre sin red mantiene el GPS pausado y permite confirmar después", async () => {
  jest
    .mocked(changeTrip)
    .mockResolvedValueOnce({
      ok: false,
      error: { code: "NETWORK", message: "Sin red" },
    })
    .mockResolvedValueOnce(success);
  const dialog = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  try {
    await render(
      <LiveTripControls initialRunning={true} onRefresh={() => {}} />,
    );
    for (const attempt of [0, 1]) {
      await fireEvent.press(screen.getByText("Finalizar recorrido"));
      await act(async () => dialog.mock.calls[attempt][2]?.[1]?.onPress?.());
      if (!attempt) expect(screen.getByText(/GPS pausado/)).toBeTruthy();
    }
    expect(screen.getByText("Recorrido finalizado.")).toBeTruthy();
    expect(sendPosition).not.toHaveBeenCalled();
  } finally {
    dialog.mockRestore();
  }
});

test("un permiso denegado impide iniciar en Core", async () => {
  jest
    .mocked(ensureLocation)
    .mockRejectedValueOnce(new Error("Permiso denegado"));
  await render(
    <LiveTripControls initialRunning={false} onRefresh={() => {}} />,
  );
  await fireEvent.press(screen.getByText("Iniciar recorrido"));
  expect(await screen.findByText("Permiso denegado")).toBeTruthy();
  expect(changeTrip).not.toHaveBeenCalled();
});

test("confirma inicio, descarta muestras tras finalizar y libera el GPS", async () => {
  jest.mocked(changeTrip).mockResolvedValue(success);
  jest.mocked(sendPosition).mockResolvedValue(success);
  const remove = jest.fn();
  jest.mocked(watchDriverLocation).mockResolvedValue({ remove });
  const dialog = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  try {
    await render(
      <LiveTripControls initialRunning={false} onRefresh={() => {}} />,
    );
    await fireEvent.press(screen.getByText("Iniciar recorrido"));
    expect(changeTrip).toHaveBeenCalledWith(true);
    await waitFor(() => expect(watchDriverLocation).toHaveBeenCalled());
    const sample = jest.mocked(watchDriverLocation).mock.calls[0][0];
    const point = { latitud: -18.083772, longitud: -70.264333, velocidad: 0 };
    await act(async () => sample(point));
    expect(sendPosition).toHaveBeenCalledWith(point);
    expect(screen.getByText("GPS activo")).toBeTruthy();
    expect(screen.getByText("Transmitiendo")).toBeTruthy();
    jest
      .mocked(sendPosition)
      .mockResolvedValueOnce({
        ok: false,
        error: { code: "NETWORK", message: "Sin red" },
      });
    await act(async () => sample(point));
    expect(screen.getByText("Sin transmisión")).toBeTruthy();
    await fireEvent.press(screen.getByText("Finalizar recorrido"));
    await act(async () => dialog.mock.calls[0][2]?.[1]?.onPress?.());
    expect(changeTrip).toHaveBeenLastCalledWith(false);
    expect(remove).toHaveBeenCalled();
    await act(async () => sample(point));
    expect(sendPosition).toHaveBeenCalledTimes(2);
  } finally {
    dialog.mockRestore();
  }
});
