import {
  Pressable,
  View,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from "react-native";
import Check from "lucide-react-native/icons/check";
import { AppIcon } from "./AppIcon";
import { colors, radius, spacing, touchTarget } from "@/theme";
import { AppText } from "./AppText";

type Props = {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  style?: StyleProp<ViewStyle>;
};

export function Checkbox({ checked, onChange, label, style }: Props) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={() => onChange(!checked)}
      style={[s.row, style]}
    >
      <View style={[s.box, checked && s.boxChecked]}>
        {checked && <AppIcon icon={Check} size={14} color={colors.surface} />}
      </View>
      <AppText variant="label" style={s.label}>{label}</AppText>
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.compact,
    ...touchTarget,
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.controlBorder,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  boxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  label: { flexShrink: 1 },
});
