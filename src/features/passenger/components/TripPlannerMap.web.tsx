import { View } from "react-native";
import { AppText } from "../../../components/AppText";
import type { TripPlannerMapProps } from "./TripPlannerMap";

export function TripPlannerMap(_props: TripPlannerMapProps) {
  return <View style={{ minHeight: 100, flex: _props.fill ? 1 : undefined, padding: 16, backgroundColor: "#E2E8F0", borderRadius: 16 }}>
    <AppText>La selección manual sobre el mapa está disponible en Android. Puedes buscar lugares en esta pantalla.</AppText>
  </View>;
}
