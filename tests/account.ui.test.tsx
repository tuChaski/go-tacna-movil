import { act, render, screen, fireEvent } from "@testing-library/react-native";
import { AccountScreen } from "../src/features/auth/components/AccountScreen";
import { loadAccount, useSession } from "../src/features/auth/store/session";
jest.mock("../src/features/auth/store/session", () => ({
  useSession: jest.fn(),
  loadAccount: jest.fn(),
  endSession: jest.fn(),
}));
const props = { onBack: jest.fn(), onLogin: jest.fn(), onRegister: jest.fn() };
test("el invitado puede acceder y explorar sin consultar datos privados", async () => {
  jest.mocked(useSession).mockReturnValue({
    role: null,
    name: "",
    busy: false,
    notice: "",
  } as never);
  await render(<AccountScreen {...props} />);
  expect(loadAccount).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("button", { name: "Iniciar sesión" }));
  expect(props.onLogin).toHaveBeenCalled();
});
test("la cuenta muestra el perfil confirmado y permite reintentar un fallo", async () => {
  jest.mocked(useSession).mockReturnValue({
    role: "pasajero",
    name: "Ana",
    busy: false,
    notice: "",
  } as never);
  jest.mocked(loadAccount).mockResolvedValueOnce({
    ok: false,
    error: { code: "NETWORK", message: "Servicio inaccesible" },
  });
  await render(<AccountScreen {...props} />);
  expect(await screen.findByText("Servicio inaccesible")).toBeTruthy();
  jest.mocked(loadAccount).mockResolvedValueOnce({
    ok: true,
    data: {
      data: {
        data: { nombre: "Ana", rol: "pasajero", activo: true },
        success: true,
      },
    },
  } as never);
  await fireEvent.press(
    screen.getByRole("button", { name: "Intentar de nuevo" }),
  );
  expect(await screen.findByText("Ana")).toBeTruthy();
});

/** Una respuesta tardía de la primera cuenta no debe sustituir la identidad
 * de la segunda tras cerrar sesión y volver a iniciar. */
test("descarta el perfil anterior al salir y entrar con otra cuenta", async () => {
  const session = (name: string) =>
    jest.mocked(useSession).mockReturnValue({
      role: name ? "pasajero" : null,
      name,
      busy: false,
      notice: "",
      ready: true,
    });
  const profile = (nombre: string) =>
    ({
      ok: true,
      data: {
        data: {
          success: true,
          data: { nombre, rol: "pasajero", activo: true },
        },
      },
    }) as Awaited<ReturnType<typeof loadAccount>>;
  let complete!: (value: Awaited<ReturnType<typeof loadAccount>>) => void;
  session("Ana");
  jest.mocked(loadAccount).mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        complete = resolve;
      }),
  );
  const view = await render(<AccountScreen {...props} />);
  session("");
  await view.rerender(<AccountScreen {...props} />);
  expect(screen.getByText("Iniciar sesión")).toBeTruthy();
  session("Luis");
  jest.mocked(loadAccount).mockResolvedValueOnce(profile("Luis"));
  await view.rerender(<AccountScreen {...props} />);
  expect(await screen.findByText("Luis")).toBeTruthy();
  await act(() => complete(profile("Ana")));
  expect(screen.queryByText("Ana")).toBeNull();
  expect(screen.getByText("Luis")).toBeTruthy();
});
