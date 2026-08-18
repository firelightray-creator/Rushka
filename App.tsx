import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { BarChart3, Home, Plus, Settings } from "lucide-react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as Haptics from "expo-haptics";

import { AddSubscriptionModal } from "./src/components/AddSubscriptionModal";
import { SubscriptionDetailModal } from "./src/components/SubscriptionDetailModal";
import { colors } from "./src/components/ui";
import { toLocalDateString } from "./src/domain/subscription";
import type {
  Subscription,
  SubscriptionDraft,
} from "./src/domain/subscription";
import { useSubscriptions } from "./src/hooks/useSubscriptions";
import { HomeScreen } from "./src/screens/HomeScreen";
import { InsightsScreen } from "./src/screens/InsightsScreen";
import { OnboardingScreen } from "./src/screens/OnboardingScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";

type Tab = "home" | "insights" | "settings";

function futureDate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toLocalDateString(date);
}

function AppContent() {
  const store = useSubscriptions();
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [addVisible, setAddVisible] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedSubscription = useMemo(
    () =>
      store.subscriptions.find(
        (subscription) => subscription.id === selectedId,
      ) ?? null,
    [selectedId, store.subscriptions],
  );

  function haptic() {
    if (Platform.OS !== "web") {
      void Haptics.selectionAsync();
    }
  }

  function selectTab(tab: Tab) {
    haptic();
    setActiveTab(tab);
  }

  function openAdd() {
    haptic();
    setAddVisible(true);
  }

  function saveSubscription(draft: SubscriptionDraft) {
    store.addSubscription(draft);
    if (Platform.OS !== "web") {
      void Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success,
      );
    }
  }

  function openSubscription(subscription: Subscription) {
    haptic();
    setSelectedId(subscription.id);
  }

  function startEmpty() {
    store.finishOnboarding();
  }

  function startDemo() {
    const examples: SubscriptionDraft[] = [
      {
        name: "Онлайн-кинотеатр",
        amount: 399,
        billingCycle: "monthly",
        nextCharge: futureDate(4),
        category: "entertainment",
        usage: "rarely",
        reminderDays: 3,
      },
      {
        name: "Облачное хранилище",
        amount: 149,
        billingCycle: "monthly",
        nextCharge: futureDate(11),
        category: "work",
        usage: "often",
        reminderDays: 3,
      },
      {
        name: "Курс английского",
        amount: 2_990,
        billingCycle: "yearly",
        nextCharge: futureDate(28),
        category: "education",
        usage: "sometimes",
        reminderDays: 7,
      },
    ];

    examples.forEach(store.addSubscription);
    store.finishOnboarding();
  }

  if (store.loading) {
    return (
      <View style={styles.loading}>
        <View style={styles.loadingMark}>
          <Text style={styles.loadingMarkText}>₽</Text>
        </View>
        <ActivityIndicator color={colors.green} size="small" />
      </View>
    );
  }

  if (!store.settings.onboardingComplete) {
    return <OnboardingScreen onDemo={startDemo} onStart={startEmpty} />;
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.safeArea}>
      <View style={styles.appFrame}>
        <View style={styles.screen}>
          {activeTab === "home" && (
            <HomeScreen
              onAdd={openAdd}
              onInsights={() => selectTab("insights")}
              onOpen={openSubscription}
              onSettings={() => selectTab("settings")}
              settings={store.settings}
              subscriptions={store.subscriptions}
            />
          )}
          {activeTab === "insights" && (
            <InsightsScreen
              onOpen={openSubscription}
              settings={store.settings}
              subscriptions={store.subscriptions}
            />
          )}
          {activeTab === "settings" && (
            <SettingsScreen
              onClearAll={store.clearAll}
              onCurrencyChange={store.setCurrency}
              onNotificationsChange={store.setNotificationsEnabled}
              settings={store.settings}
              subscriptionCount={store.subscriptions.length}
            />
          )}
        </View>

        <BottomNavigation
          activeTab={activeTab}
          onAdd={openAdd}
          onSelect={selectTab}
        />

        {store.error && (
          <View style={styles.errorToast}>
            <Text style={styles.errorText}>{store.error}</Text>
          </View>
        )}
      </View>

      <AddSubscriptionModal
        onClose={() => setAddVisible(false)}
        onSave={saveSubscription}
        visible={addVisible}
      />
      <SubscriptionDetailModal
        currency={store.settings.currency}
        onClose={() => setSelectedId(null)}
        onDelete={store.removeSubscription}
        onMarkPaid={store.markAsPaid}
        onToggle={store.toggleSubscription}
        subscription={selectedSubscription}
      />
    </SafeAreaView>
  );
}

function BottomNavigation({
  activeTab,
  onAdd,
  onSelect,
}: {
  activeTab: Tab;
  onAdd: () => void;
  onSelect: (tab: Tab) => void;
}) {
  const items = [
    { tab: "home" as const, label: "Главная", icon: Home },
    { tab: "insights" as const, label: "Экономия", icon: BarChart3 },
    { tab: "settings" as const, label: "Настройки", icon: Settings },
  ];

  return (
    <View style={styles.navWrap}>
      <View style={styles.nav}>
        {items.slice(0, 2).map(({ tab, label, icon: Icon }) => {
          const selected = activeTab === tab;
          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              key={tab}
              onPress={() => onSelect(tab)}
              style={({ pressed }) => [
                styles.navItem,
                pressed && styles.pressed,
              ]}
            >
              <Icon
                color={selected ? colors.green : colors.muted}
                fill={selected && tab === "home" ? colors.mintStrong : "none"}
                size={21}
                strokeWidth={selected ? 2.6 : 2}
              />
              <Text
                style={[styles.navLabel, selected && styles.navLabelSelected]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}

        <Pressable
          accessibilityLabel="Добавить подписку"
          accessibilityRole="button"
          onPress={onAdd}
          style={({ pressed }) => [
            styles.addButton,
            pressed && styles.addButtonPressed,
          ]}
        >
          <Plus color={colors.white} size={27} strokeWidth={2.7} />
        </Pressable>

        <View style={styles.navSpacer} />

        {items.slice(2).map(({ tab, label, icon: Icon }) => {
          const selected = activeTab === tab;
          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              key={tab}
              onPress={() => onSelect(tab)}
              style={({ pressed }) => [
                styles.navItem,
                pressed && styles.pressed,
              ]}
            >
              <Icon
                color={selected ? colors.green : colors.muted}
                size={21}
                strokeWidth={selected ? 2.6 : 2}
              />
              <Text
                style={[styles.navLabel, selected && styles.navLabelSelected]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar backgroundColor={colors.background} style="dark" />
      <View style={styles.root}>
        <AppContent />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#E2E9E5",
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  appFrame: {
    flex: 1,
    width: "100%",
    maxWidth: 620,
    alignSelf: "center",
    backgroundColor: colors.background,
  },
  screen: {
    flex: 1,
  },
  loading: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  loadingMark: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: colors.green,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingMarkText: {
    color: colors.white,
    fontSize: 27,
    fontWeight: "900",
  },
  navWrap: {
    position: "absolute",
    right: 12,
    bottom: 8,
    left: 12,
    alignItems: "center",
  },
  nav: {
    width: "100%",
    minHeight: 72,
    maxWidth: 540,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: 9,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 9 },
    shadowOpacity: 0.09,
    shadowRadius: 22,
    elevation: 9,
  },
  navItem: {
    minWidth: 72,
    minHeight: 55,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  navSpacer: {
    flex: 0.8,
    minWidth: 58,
  },
  navLabel: {
    color: colors.muted,
    fontSize: 9,
    lineHeight: 12,
    fontWeight: "600",
  },
  navLabelSelected: {
    color: colors.green,
    fontWeight: "800",
  },
  addButton: {
    position: "absolute",
    left: "50%",
    top: -20,
    width: 58,
    height: 58,
    marginLeft: -29,
    zIndex: 2,
    borderRadius: 20,
    borderWidth: 5,
    borderColor: colors.background,
    backgroundColor: colors.green,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.greenDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 8,
  },
  addButtonPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
  pressed: {
    opacity: 0.68,
  },
  errorToast: {
    position: "absolute",
    right: 18,
    bottom: 90,
    left: 18,
    borderRadius: 14,
    backgroundColor: colors.red,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  errorText: {
    color: colors.white,
    fontSize: 12,
    textAlign: "center",
    fontWeight: "700",
  },
});
