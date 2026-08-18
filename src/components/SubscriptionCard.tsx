import { ChevronRight } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { Currency, Subscription } from "../domain/subscription";
import { daysUntil } from "../domain/subscription";
import {
  categoryEmoji,
  cycleLabels,
  formatChargeDate,
  formatMoney,
} from "../lib/format";
import { colors } from "./ui";

type Props = {
  subscription: Subscription;
  currency: Currency;
  onPress: () => void;
};

export function SubscriptionCard({
  subscription,
  currency,
  onPress,
}: Props) {
  const days = daysUntil(subscription.nextCharge);
  const urgent = days >= 0 && days <= subscription.reminderDays;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${subscription.name}, ${formatMoney(subscription.amount, currency)}, списание ${formatChargeDate(subscription.nextCharge)}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        !subscription.active && styles.inactive,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.icon}>
        <Text style={styles.emoji}>{categoryEmoji[subscription.category]}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.titleLine}>
          <Text numberOfLines={1} style={styles.name}>
            {subscription.name}
          </Text>
          {!subscription.active && <Text style={styles.paused}>Пауза</Text>}
        </View>
        <Text style={[styles.meta, urgent && styles.urgent]}>
          {subscription.active
            ? `Спишется ${formatChargeDate(subscription.nextCharge)}`
            : "Не входит в расчёт"}
        </Text>
      </View>

      <View style={styles.priceBlock}>
        <Text style={styles.price}>
          {formatMoney(subscription.amount, currency)}
        </Text>
        <Text style={styles.cycle}>{cycleLabels[subscription.billingCycle]}</Text>
      </View>

      <ChevronRight color={colors.muted} size={18} strokeWidth={2.2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 84,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  inactive: {
    opacity: 0.58,
  },
  pressed: {
    opacity: 0.72,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 22,
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  titleLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  name: {
    flexShrink: 1,
    color: colors.ink,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: "700",
  },
  paused: {
    color: colors.muted,
    backgroundColor: colors.background,
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 2,
    overflow: "hidden",
    fontSize: 10,
    fontWeight: "700",
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 17,
  },
  urgent: {
    color: colors.red,
    fontWeight: "700",
  },
  priceBlock: {
    alignItems: "flex-end",
    gap: 3,
  },
  price: {
    color: colors.ink,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: "800",
  },
  cycle: {
    maxWidth: 72,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 13,
    textAlign: "right",
  },
});
