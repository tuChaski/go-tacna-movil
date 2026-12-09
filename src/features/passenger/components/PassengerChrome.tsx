import { router } from "expo-router";
import type { PropsWithChildren, ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapPinned from "lucide-react-native/icons/map-pinned";
import Route from "lucide-react-native/icons/route";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import { AppIcon } from "../../../components/AppIcon";
import { AppText } from "../../../components/AppText";
import { BrandMark } from "../../../components/AppHeader";
import { IconButton } from "../../../components/IconButton";
import { colors, radius, spacing, touchTarget } from "../../../theme";

type Section = "plan" | "routes";

/** Mantiene la cabecera y las dos secciones visibles sin cubrir el mapa. */
export function PassengerChrome({ active, account, onBack, children }: PropsWithChildren<{ active: Section; account?: ReactNode; onBack?: () => void }>) {
  return <SafeAreaView style={styles.screen}>
    <View style={styles.header}>
      {onBack && <IconButton label="Volver" icon={ArrowLeft} onPress={onBack} />}
      <View style={styles.logo} accessibilityLabel="Go Tacna">
        <BrandMark />
      </View>
      <AppText variant="heading" style={styles.brand}>Go Tacna</AppText>
      {account}
    </View>
    <View style={styles.content}>{children}</View>
    <View style={styles.tabs} accessibilityRole="tablist">
      <Tab title="Cómo llegar" active={active === "plan"} icon={MapPinned} onPress={() => { if (active !== "plan") router.replace("/trip-planner"); }} />
      <Tab title="Ver rutas" active={active === "routes"} icon={Route} onPress={() => { if (active !== "routes") router.replace("/passenger"); }} />
    </View>
  </SafeAreaView>;
}

function Tab({ title, active, icon, onPress }: { title: string; active: boolean; icon: typeof Route; onPress: () => void }) {
  return <Pressable accessibilityRole="tab" accessibilityLabel={title} accessibilityState={{ selected: active }}
    onPress={onPress} style={[styles.tab, active && styles.tabActive]}>
    <AppIcon icon={icon} size={20} color={active ? colors.primaryInk : colors.muted} />
    <AppText variant="label" style={{ color: active ? colors.primaryInk : colors.muted }}>{title}</AppText>
  </Pressable>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { height: 58, paddingHorizontal: spacing.md, flexDirection: "row", alignItems: "center", gap: spacing.sm, backgroundColor: colors.surface, borderBottomWidth: 1, borderColor: colors.border },
  logo: { width: 34, height: 34, alignItems: "center", justifyContent: "center" },
  brand: { color: colors.navy, flex: 1 },
  content: { flex: 1, minHeight: 0 },
  tabs: { minHeight: 70, flexDirection: "row", backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, gap: spacing.sm },
  tab: { ...touchTarget, flex: 1, alignItems: "center", justifyContent: "center", gap: 2, borderRadius: radius.lg },
  tabActive: { backgroundColor: "#DBEAFE" },
});
