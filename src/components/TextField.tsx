import { useState } from "react";
import {
  View,
  TextInput,
  Pressable,
  StyleSheet,
  TextInputProps,
} from "react-native";
import Eye from "lucide-react-native/icons/eye";
import EyeOff from "lucide-react-native/icons/eye-off";
import { AppIcon } from "./AppIcon";
import { AppText } from "./AppText";
import { colors, radius } from "@/theme";

type Props = TextInputProps & {
  label: string;
  error?: string;
  hint?: string;
  secure?: boolean;
  prefix?: string;
};

export function TextField({ label, error, hint, secure, prefix, ...rest }: Props) {
  const [hidden, setHidden] = useState(!!secure);
  const [focused, setFocused] = useState(false);

  return (
    <View style={s.wrapper}>
      <AppText variant="label" style={s.label}>
        {label}
      </AppText>
      <View style={[s.box, focused && s.boxFocused, error ? s.boxError : null]}>
        {prefix && <AppText style={s.prefix}>{prefix}</AppText>}
        <TextInput
          accessibilityLabel={label}
          style={s.input}
          placeholderTextColor={colors.muted}
          secureTextEntry={hidden}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...rest}
        />
        {secure && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              hidden ? "Mostrar contraseña" : "Ocultar contraseña"
            }
            onPress={() => setHidden(!hidden)}
            style={{
              minHeight: 48,
              minWidth: 48,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <AppIcon
              icon={hidden ? Eye : EyeOff}
              size={20}
              color={colors.muted}
            />
          </Pressable>
        )}
      </View>

      {error ? (
        <AppText variant="small" accessibilityRole="alert" style={s.error}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="small" style={s.hint}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrapper: { marginBottom: 0 },
  label: {
    fontWeight: "600",
    color: colors.text,
    marginBottom: 8,
  },
  box: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.controlBorder,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    minHeight: 50,
  },
  boxFocused: { borderColor: colors.primary },
  boxError: { borderColor: colors.error },
  prefix: { color: colors.muted, fontSize: 16, marginRight: 6 },
  input: { flex: 1, color: colors.text, fontSize: 16, minHeight: 48 },
  hint: { color: colors.muted, marginTop: 6, marginLeft: 2 },
  error: { color: colors.errorInk, marginTop: 6, marginLeft: 2 },
});
