import { render } from "@testing-library/react-native";
import { router } from "expo-router";
import { AppNavigator } from "../src/navigation/AppNavigator";
import { useSession } from "../src/features/auth/store/session";

jest.mock("expo-router", () => {
  const Stack = Object.assign(({children}: {children: React.ReactNode}) => children, {
    Protected: ({guard,children}: {guard: boolean;children: React.ReactNode}) => guard ? children : null,
    Screen: () => null,
  });
  return { Stack, router: {replace: jest.fn()} };
});
jest.mock("../src/features/auth/store/session", () => ({
  useSession: jest.fn(), restore: jest.fn(),
}));

test.each(["pasajero", "conductor"])("restaurar %s espera la sesión lista antes de dirigir a su vista", async role => {
  jest.mocked(router.replace).mockClear();
  jest.mocked(useSession).mockReturnValue({role:null,ready:false} as never);
  const view = await render(<AppNavigator />);
  jest.mocked(useSession).mockReturnValue({role,ready:false} as never);
  await view.rerender(<AppNavigator />);
  expect(router.replace).not.toHaveBeenCalled();
  jest.mocked(useSession).mockReturnValue({role,ready:true} as never);
  await view.rerender(<AppNavigator />);
  expect(router.replace).toHaveBeenLastCalledWith(role === "conductor" ? "/driver" : "/passenger");
  await view.rerender(<AppNavigator />);
  expect(router.replace).toHaveBeenCalledTimes(1);
});

test.each(["pasajero","conductor"])("el acceso %s dirige a su vista y conserva la navegación al revalidar", async role => {
  jest.mocked(router.replace).mockClear();
  jest.mocked(useSession).mockReturnValue({role:null,ready:true} as never);
  const view=await render(<AppNavigator />);
  jest.mocked(useSession).mockReturnValue({role,ready:true} as never);
  await view.rerender(<AppNavigator />);
  expect(router.replace).toHaveBeenLastCalledWith(role === "conductor" ? "/driver" : "/passenger");
  await view.rerender(<AppNavigator />);
  expect(router.replace).toHaveBeenCalledTimes(1);
});
