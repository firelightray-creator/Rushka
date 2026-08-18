import {
  Bell,
  CalendarClock,
  ChevronRight,
  Plus,
  ShieldCheck,
  Sparkles,
  WalletCards,
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { SubscriptionCard } from "../components/SubscriptionCard";
import { Button, Card, colors, SectionHeader } from "../components/ui";
import type {
  Subscription,
  UserSettings,
} from "../domain/subscription";
import {
  daysUntil,
  monthlyTotal,
  savingsCandidates,
  upcomingTotal,
} from "../domain/subscription";
import {
  formatMoney,
  pluralizeSubscriptions,
} from "../lib/format";

type Props = {
  subscriptions: Subscription[];
  settings: UserSettings;
  onAdd: () => void;
  onInsights: () => void;
  onOpen: (subscription: Subscription) => void;
  onSettings: () => void;
};

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 6) return "Доброй ночи";
  if (hour < 12) return "Доброе утро";
  if (hour < 18) return "Добрый день";
  return "Добрый вечер";
}

export function HomeScreen({
  subscriptions,
  settings,
  onAdd,
  onInsights,
  onOpen,
  onSettings,
}: Props) {
  const active = subscriptions.filter((subscription) => subscription.active);
  const paused = subscriptions.filter((subscription) => !subscription.active);
  const sorted = [...active].sort(
    (left, right) =>
      daysUntil(left.nextCharge) - daysUntil(right.nextCharge),
  );
  const monthly = monthlyTotal(subscriptions);
  const next30 = upcomingTotal(subscriptions);
  const candidates = savingsCandidates(subscriptions);
  const candidateSavings = monthlyTotal(candidates);

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting()}</Text>
          <Text style={styles.headerTitle}>Ваши подписки</Text>
        </View>
        <Pressable
          accessibilityLabel="Открыть настройки напоминаний"
          accessibilityRole="button"
          onPress={onSettings}
          style={({ pressed }) => [
            styles.notificationButton,
            pressed && styles.pressed,
          ]}
        >
          <Bell color={colors.ink} size={21} strokeWidth={2.2} />
          {settings.notificationsEnabled && <View style={styles.statusDot} />}
        </Pressable>
      </View>

      <LinearGradient
        colors={["#10845B", "#075A3B"]}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.balanceCard}
      >
        <View style={styles.balanceTop}>
          <View>
            <Text style={styles.balanceLabel}>В среднем за месяц</Text>
            <Text
              adjustsFontSizeToFit
              numberOfLines={1}
              style={styles.balanceValue}
            >
              {formatMoney(monthly, settings.currency)}
            </Text>
          </View>
          <View style={styles.walletIcon}>
            <WalletCards color={colors.white} size={23} strokeWidth={2} />
          </View>
        </View>

        <View style={styles.balanceDivider} />

        <View style={styles.balanceStats}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>В ближайшие 30 дней</Text>
            <Text style={styles.statValue}>
              {formatMoney(next30, settings.currency)}
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statLabel}>За год по прогнозу</Text>
            <Text style={styles.statValue}>
              {formatMoney(monthly * 12, settings.currency)}
            </Text>
          </View>
        </View>
      </LinearGradient>

      {candidates.length > 0 && (
        <Pressable
          accessibilityRole="button"
          onPress={onInsights}
          style={({ pressed }) => [
            styles.savingsBanner,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.savingsIcon}>
            <Sparkles color={colors.greenDark} size={19} />
          </View>
          <View style={styles.savingsCopy}>
            <Text style={styles.savingsTitle}>
              Можно вернуть до{" "}
              {formatMoney(candidateSavings, settings.currency)} в месяц
            </Text>
            <Text style={styles.savingsText}>
              {pluralizeSubscriptions(candidates.length)} почти не используются
            </Text>
          </View>
          <ChevronRight color={colors.greenDark} size={19} />
        </Pressable>
      )}

      <SectionHeader
        title={active.length > 0 ? "Ближайшие списания" : "Подписки"}
        accessory={
          active.length > 0 ? (
            <Text style={styles.sectionCount}>
              {pluralizeSubscriptions(active.length)}
            </Text>
          ) : undefined
        }
      />

      {subscriptions.length === 0 ? (
        <Card style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <CalendarClock color={colors.green} size={27} strokeWidth={2} />
          </View>
          <Text style={styles.emptyTitle}>Добавьте первое списание</Text>
          <Text style={styles.emptyText}>
            Начните с подписки, которую легко забыть: пробный период, облако,
            связь или онлайн-сервис.
          </Text>
          <Button
            icon={<Plus color={colors.white} size={19} strokeWidth={2.5} />}
            label="Добавить подписку"
            onPress={onAdd}
          />
        </Card>
      ) : (
        <View style={styles.list}>
          {sorted.map((subscription) => (
            <SubscriptionCard
              currency={settings.currency}
              key={subscription.id}
              onPress={() => onOpen(subscription)}
              subscription={subscription}
            />
          ))}
        </View>
      )}

      {paused.length > 0 && (
        <>
          <SectionHeader title="На паузе" />
          <View style={styles.list}>
            {paused.map((subscription) => (
              <SubscriptionCard
                currency={settings.currency}
                key={subscription.id}
                onPress={() => onOpen(subscription)}
                subscription={subscription}
              />
            ))}
          </View>
        </>
      )}

      <View style={styles.privacyNote}>
        <ShieldCheck color={colors.green} size={18} />
        <Text style={styles.privacyText}>
          Финансовые данные хранятся только на этом устройстве
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 128,
  },
  header: {
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  greeting: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: "600",
  },
  headerTitle: {
    marginTop: 2,
    color: colors.ink,
    fontSize: 26,
    lineHeight: 31,
    fontWeight: "900",
    letterSpacing: -0.6,
  },
  notificationButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  statusDot: {
    position: "absolute",
    top: 11,
    right: 11,
    width: 7,
    height: 7,
    borderRadius: 99,
    borderWidth: 1.5,
    borderColor: colors.white,
    backgroundColor: colors.green,
  },
  pressed: {
    opacity: 0.76,
  },
  balanceCard: {
    borderRadius: 28,
    padding: 20,
    shadowColor: colors.greenDark,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 22,
    elevation: 6,
  },
  balanceTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 16,
  },
  balanceLabel: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 13,
    lineHeight: 17,
    fontWeight: "600",
  },
  balanceValue: {
    marginTop: 5,
    color: colors.white,
    fontSize: 36,
    lineHeight: 43,
    fontWeight: "900",
    letterSpacing: -1.2,
  },
  walletIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  balanceDivider: {
    height: 1,
    marginVertical: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  balanceStats: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  stat: {
    flex: 1,
  },
  statDivider: {
    width: 1,
    marginHorizontal: 16,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  statLabel: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 10,
    lineHeight: 13,
  },
  statValue: {
    marginTop: 4,
    color: colors.white,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: "800",
  },
  savingsBanner: {
    marginTop: 14,
    borderRadius: 20,
    backgroundColor: colors.amberSoft,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  savingsIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: "#FFE6A5",
    alignItems: "center",
    justifyContent: "center",
  },
  savingsCopy: {
    flex: 1,
  },
  savingsTitle: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "800",
  },
  savingsText: {
    marginTop: 2,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 16,
  },
  sectionCount: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 16,
  },
  list: {
    gap: 10,
  },
  emptyCard: {
    alignItems: "center",
    padding: 24,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: colors.mint,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    marginTop: 17,
    color: colors.ink,
    fontSize: 19,
    lineHeight: 24,
    fontWeight: "800",
  },
  emptyText: {
    marginTop: 7,
    marginBottom: 20,
    maxWidth: 340,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  privacyNote: {
    marginTop: 28,
    marginHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  privacyText: {
    flexShrink: 1,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 15,
    textAlign: "center",
  },
});
