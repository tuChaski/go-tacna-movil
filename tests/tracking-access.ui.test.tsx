import { render, screen } from "@testing-library/react-native";
import { TrackingAccessNotice } from "../src/features/passenger/components/TrackingAccessNotice";
import { roleRequest } from "../src/features/auth/store/session";

jest.mock("../src/features/auth/store/session", () => ({ roleRequest: jest.fn() }));
const request = jest.mocked(roleRequest);
beforeEach(() => request.mockReset());

test("el invitado ve el cupo público sin consultar el permiso privado", async () => {
  await render(<TrackingAccessNotice guest />);
  expect(screen.getByText(/Como invitado/)).toBeTruthy();
  expect(request).not.toHaveBeenCalled();
});

test.each([
  ["gratuito", 2, /Plan gratuito/],
  ["premium", null, /Plan Premium/],
] as const)("explica el permiso %s confirmado por Core", async (plan, max_micros, label) => {
  const body = { data: { plan, max_micros } };
  request.mockResolvedValueOnce({ ok: true, data: { statusCode: 200, data: body } });
  await render(<TrackingAccessNotice guest={false} />);
  expect(await screen.findByText(label)).toBeTruthy();
  const validate = request.mock.calls[0][2];
  expect(validate(body)).toBe(true);
  expect(validate({ data: { plan: "premium", max_micros: 2 } })).toBe(false);
});

test("un fallo de red deja el plan sin confirmar", async () => {
  request.mockResolvedValueOnce({ ok: false, error: { code: "NETWORK", message: "Sin conexión" } });
  await render(<TrackingAccessNotice guest={false} />);
  expect(await screen.findByText("No se pudo confirmar tu plan.")).toBeTruthy();
});
