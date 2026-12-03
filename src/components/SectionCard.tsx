import type { PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";
import { colors, radius, spacing } from "../theme";
import { AppText } from "./AppText";
import { AppIcon } from "./AppIcon";
import type { LucideIcon } from "lucide-react-native";

/** Agrupa información relacionada sin añadir navegación ni lógica de dominio.
 * El título es opcional para reutilizar la misma superficie en cuenta y flota. */
export function SectionCard({
  title,
  icon,
  accent = colors.navy,
  subtitle,
  children,
}: PropsWithChildren<{
  title: string;
  icon?: LucideIcon;
  accent?: string;
  subtitle?: string;
}>) {
  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        {icon && (
          <View style={[styles.symbol, { backgroundColor: accent }]}>
            <AppIcon icon={icon} size={22} color={colors.surface} />
          </View>
        )}
        <View style={styles.headingText}>
          <AppText variant="heading" accessibilityRole="header">
            {title}
          </AppText>
          {subtitle && (
            <AppText variant="small" style={{ color: colors.muted }}>
              {subtitle}
            </AppText>
          )}
        </View>
      </View>
      {children}
    </View>
  );
}
const styles = StyleSheet.create({
  heading: { flexDirection: "row", alignItems: "center", gap: spacing.compact },
  headingText: { flex: 1, gap: spacing.xs },
  symbol: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.compact,
  },
});
