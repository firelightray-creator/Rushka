import type { PropsWithChildren, ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

export const colors = {
  background: "#F3F6F4",
  surface: "#FFFFFF",
  ink: "#10261D",
  muted: "#687970",
  line: "#DFE7E2",
  green: "#0E7A53",
  greenDark: "#08583B",
  mint: "#E4F6ED",
  mintStrong: "#C8ECD9",
  amber: "#F7C85F",
  amberSoft: "#FFF3D3",
  red: "#C94F4F",
  redSoft: "#FCE8E8",
  white: "#FFFFFF",
  black: "#000000",
} as const;

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  icon?: ReactNode;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  accessibilityHint?: string;
};

export function Button({
  label,
  onPress,
  variant = "primary",
  icon,
  disabled = false,
  loading = false,
  fullWidth = true,
  accessibilityHint,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[`button_${variant}`],
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "primary" ? colors.white : colors.green}
          size="small"
        />
      ) : (
        <>
          {icon}
          <Text style={[styles.buttonText, styles[`buttonText_${variant}`]]}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  icon?: ReactNode;
};

export function Chip({
  label,
  selected = false,
  onPress,
  icon,
}: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.chipSelected,
        pressed && styles.pressed,
      ]}
    >
      {icon}
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Card({
  children,
  style,
}: PropsWithChildren<{ style?: object }>) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionHeader({
  title,
  accessory,
}: {
  title: string;
  accessory?: ReactNode;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {accessory}
    </View>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: 18,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    borderWidth: 1,
  },
  fullWidth: {
    width: "100%",
  },
  button_primary: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  button_secondary: {
    backgroundColor: colors.mint,
    borderColor: colors.mint,
  },
  button_danger: {
    backgroundColor: colors.redSoft,
    borderColor: colors.redSoft,
  },
  button_ghost: {
    backgroundColor: "transparent",
    borderColor: colors.line,
  },
  buttonText: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: "700",
  },
  buttonText_primary: {
    color: colors.white,
  },
  buttonText_secondary: {
    color: colors.greenDark,
  },
  buttonText_danger: {
    color: colors.red,
  },
  buttonText_ghost: {
    color: colors.ink,
  },
  disabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.76,
    transform: [{ scale: 0.99 }],
  },
  chip: {
    minHeight: 40,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  chipSelected: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  chipText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "600",
  },
  chipTextSelected: {
    color: colors.white,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    padding: 18,
  },
  sectionHeader: {
    marginTop: 26,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 20,
    lineHeight: 25,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  divider: {
    height: 1,
    backgroundColor: colors.line,
  },
});
