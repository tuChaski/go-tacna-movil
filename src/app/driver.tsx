import { router } from "expo-router";
import { DriverAssignmentScreen } from "../features/driver/screens/DriverAssignmentScreen";

export default function DriverRoute() {
  return <DriverAssignmentScreen onWhatsapp={() => router.push("/driver-whatsapp")} />;
}
