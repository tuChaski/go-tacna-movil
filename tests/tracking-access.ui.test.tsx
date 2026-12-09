import { render, screen } from "@testing-library/react-native";
import { TrackingAccessNotice } from "../src/features/passenger/components/TrackingAccessNotice";
import { roleRequest } from "../src/features/auth/store/session";
import { AppText } from "../src/components/AppText";

jest.mock("../src/features/auth/store/session", () => ({ roleRequest: jest.fn() }));
const request = jest.mocked(roleRequest);
beforeEach(() => request.mockReset());

test("el invitado conserva el permiso gratuito sin mensajes técnicos", async () => {
  await render(<TrackingAccessNotice guest>{(premium) => <AppText>{premium ? "Premium" : "Invitado"}</AppText>}</TrackingAccessNotice>);
  expect(screen.getByText("Invitado")).toBeTruthy();
  expect(request).not.toHaveBeenCalled();
});

test("Core confirma Premium para la vista", async () => {
  request.mockResolvedValueOnce({ ok: true, data: { statusCode: 200, data: { data: { plan: "premium", max_micros: null } } } });
  await render(<TrackingAccessNotice guest={false}>{(premium) => <AppText>{premium ? "Premium" : "Gratuito"}</AppText>}</TrackingAccessNotice>);
  expect(await screen.findByText("Premium")).toBeTruthy();
});
