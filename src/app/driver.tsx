import { AccountActions } from "../features/auth/components/AccountActions";
import { DriverConsoleScreen } from "../features/driver/screens/DriverConsoleScreen";

/** La sesión es real. El recorrido sigue en modo de prueba hasta la integración de 4.2. */
export default function DriverRoute() {
  return <DriverConsoleScreen account={<AccountActions />} />;
}
