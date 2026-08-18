import {
  Alert,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  CalendarCheck,
  ExternalLink,
  Pause,
  Play,
  Trash2,
  X,
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

import type { Currency, Subscription } from "../domain/subscription";
import {
  annualEquivalent,
  monthlyEquivalent,
  parseLocalDate,
} from "../domain/subscription";
import {
  categoryEmoji,
  categoryLabels,
  cycleLabels,
  formatMoney,
  usageLabels,
} from "../lib/format";
import { Button, Card, colors } from "./ui";

type Props = {
  subscription: Subscription | null;
  currency: Currency;
  onClose: () => void;
  onDelete: (id: string) => void;
  onMarkPaid: (id: string) => void;
  onToggle: (id: string) => void;
};

export function SubscriptionDetailModal({
  subscription,
  currency,
  onClose,
  onDelete,
  onMarkPaid,
  onToggle,
}: Props) {
  if (!subscription) return null;

  const formattedDate = new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parseLocalDate(subscription.nextCharge));
  const subscriptionId = subscription.id;
  const subscriptionName = subscription.name;

  function confirmDelete() {
    Alert.alert(
      `Удалить «${subscriptionName}»?`,
      "История этой подписки будет удалена с устройства.",
      [
        { text: "Отмена", style: "cancel" },
        {
          text: "Удалить",
          style: "destructive",
          onPress: () => {
            onDelete(subscriptionId);
            onClose();
          },
        },
      ],
    );
  }

  function findCancellationHelp() {
    const query = encodeURIComponent(
      `как отменить подписку ${subscriptionName}`,
    );
    void Linking.openURL(`https://www.google.com/search?q=${query}`);
  }

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      presentationStyle="pageSheet"
      visible={Boolean(subscription)}
    >
      <View style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Подписка</Text>
          <Pressable
            accessibilityLabel="Закрыть"
            accessibilityRole="button"
            onPress={onClose}
            style={({ pressed }) => [
              styles.closeButton,
              pressed && styles.pressed,
            ]}
          >
            <X color={colors.ink} size={22} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <LinearGradient
            colors={
              subscription.active
                ? ["#12855C", "#07583A"]
                : ["#76867E", "#4A5B52"]
            }
            end={{ x: 1, y: 1 }}
            start={{ x: 0, y: 0 }}
            style={styles.hero}
          >
            <View style={styles.heroIcon}>
              <Text style={styles.emoji}>
                {categoryEmoji[subscription.category]}
              </Text>
            </View>
            <View style={styles.statusBadge}>
              <View
                style={[
                  styles.statusDot,
                  !subscription.active && styles.statusDotPaused,
                ]}
              />
              <Text style={styles.statusText}>
                {subscription.active ? "Активна" : "На паузе"}
              </Text>
            </View>
            <Text style={styles.name}>{subscription.name}</Text>
            <Text style={styles.amount}>
              {formatMoney(subscription.amount, currency)}
            </Text>
            <Text style={styles.cycle}>
              {cycleLabels[subscription.billingCycle]}
            </Text>
          </LinearGradient>

          <Card>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Следующее списание</Text>
              <Text style={styles.detailValue}>{formattedDate}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>В среднем за месяц</Text>
              <Text style={styles.detailValue}>
                {formatMoney(
                  monthlyEquivalent(
                    subscription.amount,
                    subscription.billingCycle,
                  ),
                  currency,
                )}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>За год по прогнозу</Text>
              <Text style={styles.detailValue}>
                {formatMoney(
                  annualEquivalent(
                    subscription.amount,
                    subscription.billingCycle,
                  ),
                  currency,
                )}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Категория</Text>
              <Text style={styles.detailValue}>
                {categoryLabels[subscription.category]}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Использование</Text>
              <Text style={styles.detailValue}>
                {usageLabels[subscription.usage]}
              </Text>
            </View>
          </Card>

          {subscription.active && (
            <Button
              icon={
                <CalendarCheck
                  color={colors.white}
                  size={19}
                  strokeWidth={2.3}
                />
              }
              label="Списание прошло — обновить дату"
              onPress={() => onMarkPaid(subscription.id)}
            />
          )}

          <Button
            icon={
              subscription.active ? (
                <Pause color={colors.greenDark} size={18} />
              ) : (
                <Play color={colors.greenDark} size={18} />
              )
            }
            label={
              subscription.active
                ? "Поставить на паузу"
                : "Вернуть в активные"
            }
            onPress={() => onToggle(subscription.id)}
            variant="secondary"
          />

          <Button
            accessibilityHint="Откроется поиск в браузере"
            icon={<ExternalLink color={colors.ink} size={18} />}
            label="Найти инструкцию по отмене"
            onPress={findCancellationHelp}
            variant="ghost"
          />

          <View style={styles.delete}>
            <Button
              icon={<Trash2 color={colors.red} size={18} />}
              label="Удалить подписку"
              onPress={confirmDelete}
              variant="danger"
            />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "800",
  },
  closeButton: {
    width: 41,
    height: 41,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingBottom: 36,
    gap: 12,
  },
  hero: {
    minHeight: 228,
    borderRadius: 29,
    padding: 20,
  },
  heroIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 25,
  },
  statusBadge: {
    position: "absolute",
    top: 20,
    right: 20,
    borderRadius: 99,
    backgroundColor: "rgba(255,255,255,0.14)",
    paddingHorizontal: 10,
    paddingVertical: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 99,
    backgroundColor: "#84E9B4",
  },
  statusDotPaused: {
    backgroundColor: "#D7DFDA",
  },
  statusText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "700",
  },
  name: {
    marginTop: 25,
    color: "rgba(255,255,255,0.76)",
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "700",
  },
  amount: {
    marginTop: 3,
    color: colors.white,
    fontSize: 37,
    lineHeight: 44,
    fontWeight: "900",
    letterSpacing: -1,
  },
  cycle: {
    marginTop: 1,
    color: "rgba(255,255,255,0.65)",
    fontSize: 12,
    lineHeight: 16,
  },
  detailRow: {
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
  },
  detailLabel: {
    flex: 1,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 16,
  },
  detailValue: {
    maxWidth: "55%",
    color: colors.ink,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "800",
    textAlign: "right",
  },
  divider: {
    height: 1,
    marginVertical: 8,
    backgroundColor: colors.line,
  },
  delete: {
    marginTop: 8,
  },
  pressed: {
    opacity: 0.7,
  },
});
