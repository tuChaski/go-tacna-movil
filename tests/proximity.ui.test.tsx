import { act, render, screen, fireEvent } from "@testing-library/react-native";
import { ProximityAlert } from "../src/features/passenger/components/ProximityAlert";
import { OccupancyInfo } from "../src/features/passenger/components/OccupancyInfo";
import { httpClient } from "../src/services/api/httpClient";
const mockPlayer = {
  play: jest.fn(),
  pause: jest.fn(),
  seekTo: jest.fn(async () => {}),
};
jest.mock("expo-audio", () => ({
  useAudioPlayer: () => mockPlayer,
  useAudioPlayerStatus: () => ({ isLoaded: true }),
}));

test("un reporte ligeramente futuro se reevalúa al avanzar el reloj sin otra posición", async () => {
  jest.useFakeTimers();
  mockPlayer.play.mockClear();
  let view: Awaited<ReturnType<typeof render>> | undefined;
  try {
    const point = { lat: -18, lng: -70 };
    const unit = {
      ...point,
      microId: 20,
      rutaId: 16,
      status: "moviendo" as const,
      speed: 12,
      lastSeen: Date.now() + 500,
    };
    view = await render(
      <ProximityAlert
        reference={point}
        units={{ 20: unit }}
        busy={false}
        onLocate={jest.fn()}
      />,
    );
    await fireEvent.press(screen.getByText("Avisarme a 200 m"));
    expect(mockPlayer.play).not.toHaveBeenCalled();
    await act(() => jest.advanceTimersByTime(1000));
    expect(mockPlayer.play).toHaveBeenCalledTimes(1);
    await act(() => jest.advanceTimersByTime(5000));
    expect(mockPlayer.play).toHaveBeenCalledTimes(1);
  } finally {
    await view?.unmount();
    jest.useRealTimers();
    mockPlayer.play.mockClear();
  }
});

test("una posición reciente dentro del radio dispara el aviso una sola vez", async () => {
  const point = { lat: -18, lng: -70 };
  const unit = {
    ...point,
    microId: 16,
    rutaId: 1,
    status: "moviendo" as const,
    speed: 6,
    lastSeen: Date.now() - 120000,
  };
  const props = { reference: point, busy: false, onLocate: jest.fn() };
  const view = await render(<ProximityAlert {...props} units={{ 16: unit }} />);
  await fireEvent.press(screen.getByText("Avisarme a 200 m"));
  expect(mockPlayer.play).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText("Cancelar alerta"));
  expect(screen.getByText("Avisarme a 200 m")).toBeTruthy();
  await fireEvent.press(screen.getByText("Avisarme a 200 m"));
  await view.rerender(
    <ProximityAlert
      {...props}
      units={{ 16: { ...unit, lat: -18.02, lastSeen: Date.now() } }}
    />,
  );
  expect(mockPlayer.play).not.toHaveBeenCalled();
  for (let i = 0; i < 2; i++)
    await view.rerender(
      <ProximityAlert
        {...props}
        units={{ 16: { ...unit, lastSeen: Date.now() } }}
      />,
    );
  expect(mockPlayer.play).toHaveBeenCalledTimes(1);
  await fireEvent.press(screen.getByText("Entendido"));
  await fireEvent.press(screen.getByText("Avisarme a 500 m"));
  expect(mockPlayer.play).toHaveBeenCalledTimes(2);
});

test("la capacidad nominal se presenta separada del aforo desconocido", async () => {
  const request = jest.spyOn(httpClient, "request").mockResolvedValue({
    ok: true,
    data: {
      statusCode: 200,
      data: { data: { id: 16, capacidad_pasajeros: 22 } },
    },
  });
  try {
    await render(<OccupancyInfo id={16} />);
    expect(
      await screen.findByText("Capacidad nominal · 22 pasajeros"),
    ).toBeTruthy();
    expect(screen.getByText("Aforo no reportado")).toBeTruthy();
  } finally {
    request.mockRestore();
  }
});
