import { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import {
  BellRing,
  Coins,
  Database,
  HeartHandshake,
  LockKeyhole,
  Trash2,
} from "lucide-react-native";

import { Button, Card, Chip, colors, Divider } from "../components/ui";
import type { Currency, UserSettings } from "../domain/subscription";
import { pluralizeSubscriptions } from "../lib/format";

type Props = {
  settings: UserSettings;
  subscriptionCount: number;
  onCurrencyChange: (currency: Currency) => void;
  onNotificationsChange: (enabled: boolean) => Promise<boolean>;
  onClearAll: () => void;
};

const currencies: { value: Currency; label: string }[] = [
  { value: "RUB", label: "₽ Рубль" },
  { value: "USD", label: "$ Доллар" },
  { value: "EUR", label: "€ Евро" },
];

export function SettingsScreen({
  settings,
  subscriptionCount,
  onCurrencyChange,
  onNotificationsChange,
  onClearAll,
}: Props) {
  const [notificationBusy, setNotificationBusy] = useState(false);

  async function handleNotifications(enabled: boolean) {
    setNotificationBusy(true);
    const changed = await onNotificationsChange(enabled);
    setNotificationBusy(false);

    if (!changed && enabled) {
      Alert.alert(
        "Напоминания недоступны",
        Platform.OS === "web"
          ? "Установите нативную версию на iOS или Android, чтобы получать локальные напоминания."
          : "Разрешите уведомления в системных настройках и попробуйте снова.",
      );
    }
  }

  function confirmClear() {
    if (subscriptionCount === 0) return;

    Alert.alert(
      "Удалить все подписки?",
      "Это действие нельзя отменить. Данные будут удалены только с этого устройства.",
      [
        { text: "Отмена", style: "cancel" },
        { text: "Удалить", style: "destructive", onPress: onClearAll },
      ],
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Настройки</Text>
        <Text style={styles.subtitle}>
          Контроль данных, напоминаний и отображения сумм.
        </Text>
      </View>

      <Text style={styles.groupLabel}>НАПОМИНАНИЯ</Text>
      <Card>
        <View style={styles.settingRow}>
          <View style={styles.settingIcon}>
            <BellRing color={colors.green} size={21} />
          </View>
          <View style={styles.settingCopy}>
            <Text style={styles.settingTitle}>До списания</Text>
            <Text style={styles.settingText}>
              Локально, в выбранный для подписки срок
            </Text>
          </View>
          <Switch
            accessibilityLabel="Включить напоминания о списаниях"
            disabled={notificationBusy}
            onValueChange={(enabled) => void handleNotifications(enabled)}
            thumbColor={colors.white}
            trackColor={{ false: "#C9D2CD", true: colors.green }}
            value={settings.notificationsEnabled}
          />
        </View>
      </Card>

      <Text style={styles.groupLabel}>ВАЛЮТА</Text>
      <Card>
        <Text style={styles.cardIntro}>
          Применяется ко всем суммам. Конвертация валют не выполняется.
        </Text>
        <View style={styles.currencyList}>
          {currencies.map(({ value, label }) => (
            <Chip
              key={value}
              label={label}
              onPress={() => onCurrencyChange(value)}
              selected={settings.currency === value}
            />
          ))}
        </View>
      </Card>

      <Text style={styles.groupLabel}>ПРИВАТНОСТЬ</Text>
      <Card>
        <View style={styles.infoRow}>
          <View style={styles.smallIcon}>
            <Database color={colors.green} size={19} />
          </View>
          <View style={styles.infoCopy}>
            <Text style={styles.infoTitle}>Только на устройстве</Text>
            <Text style={styles.infoText}>
              Суммы и названия не отправляются на сервер.
            </Text>
          </View>
        </View>
        <Divider />
        <View style={styles.infoRow}>
          <View style={styles.smallIcon}>
            <LockKeyhole color={colors.green} size={19} />
          </View>
          <View style={styles.infoCopy}>
            <Text style={styles.infoTitle}>Без банковского доступа</Text>
            <Text style={styles.infoText}>
              Приложение не запрашивает карты, почту или банковский логин.
            </Text>
          </View>
        </View>
      </Card>

      <Text style={styles.groupLabel}>КАК ПРИЛОЖЕНИЕ ЗАРАБАТЫВАЕТ</Text>
      <Card>
        <View style={styles.infoRow}>
          <View style={[styles.smallIcon, styles.goldIcon]}>
            <Coins color="#7A5615" size={19} />
          </View>
          <View style={styles.infoCopy}>
            <Text style={styles.infoTitle}>Прозрачная модель</Text>
            <Text style={styles.infoText}>
              Добровольный Pro и помеченные партнёрские предложения. Никакой
              продажи финансовых данных.
            </Text>
          </View>
        </View>
        <Divider />
        <View style={styles.infoRow}>
          <View style={[styles.smallIcon, styles.goldIcon]}>
            <HeartHandshake color="#7A5615" size={19} />
          </View>
          <View style={styles.infoCopy}>
            <Text style={styles.infoTitle}>Бесплатное ядро</Text>
            <Text style={styles.infoText}>
              Учёт, прогноз и локальные напоминания доступны без оплаты.
            </Text>
          </View>
        </View>
      </Card>

      <Text style={styles.groupLabel}>ДАННЫЕ</Text>
      <Card>
        <View style={styles.dataHeader}>
          <View>
            <Text style={styles.settingTitle}>Сохранено</Text>
            <Text style={styles.settingText}>
              {pluralizeSubscriptions(subscriptionCount)}
            </Text>
          </View>
          <Trash2 color={colors.muted} size={21} />
        </View>
        <View style={styles.deleteButton}>
          <Button
            disabled={subscriptionCount === 0}
            label="Удалить все данные"
            onPress={confirmClear}
            variant="danger"
          />
        </View>
      </Card>

      <Text style={styles.version}>До списания · версия 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 128,
  },
  header: {
    marginBottom: 27,
  },
  title: {
    color: colors.ink,
    fontSize: 29,
    lineHeight: 35,
    fontWeight: "900",
    letterSpacing: -0.7,
  },
  subtitle: {
    marginTop: 6,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  groupLabel: {
    marginTop: 21,
    marginBottom: 9,
    marginLeft: 5,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  settingIcon: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: colors.mint,
    alignItems: "center",
    justifyContent: "center",
  },
  settingCopy: {
    flex: 1,
  },
  settingTitle: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "800",
  },
  settingText: {
    marginTop: 3,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 15,
  },
  cardIntro: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 17,
  },
  currencyList: {
    marginTop: 14,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  infoRow: {
    paddingVertical: 3,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  smallIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.mint,
    alignItems: "center",
    justifyContent: "center",
  },
  goldIcon: {
    backgroundColor: colors.amberSoft,
  },
  infoCopy: {
    flex: 1,
    paddingTop: 1,
  },
  infoTitle: {
    color: colors.ink,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: "800",
  },
  infoText: {
    marginTop: 3,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
  },
  dataHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  deleteButton: {
    marginTop: 16,
  },
  version: {
    marginTop: 26,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 14,
    textAlign: "center",
  },
});
