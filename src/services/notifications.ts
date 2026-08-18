import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

import { parseLocalDate } from "../domain/subscription";
import type { Subscription } from "../domain/subscription";

const CHANNEL_ID = "renewals";

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export async function requestReminderPermission(): Promise<boolean> {
  if (Platform.OS === "web") {
    return false;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Предстоящие списания",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 180, 90, 180],
      lightColor: "#0E7A53",
    });
  }

  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

function reminderDate(subscription: Subscription): Date | null {
  const chargeDate = parseLocalDate(subscription.nextCharge);
  if (Number.isNaN(chargeDate.getTime())) {
    return null;
  }

  chargeDate.setDate(chargeDate.getDate() - subscription.reminderDays);
  chargeDate.setHours(10, 0, 0, 0);
  return chargeDate;
}

export async function syncRenewalNotifications(
  subscriptions: Subscription[],
): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((notification) => notification.content.data?.source === "renewal")
      .map((notification) =>
        Notifications.cancelScheduledNotificationAsync(notification.identifier),
      ),
  );

  const now = new Date();
  await Promise.all(
    subscriptions
      .filter((subscription) => subscription.active)
      .map(async (subscription) => {
        const triggerDate = reminderDate(subscription);
        if (!triggerDate || triggerDate <= now) {
          return;
        }

        await Notifications.scheduleNotificationAsync({
          content: {
            title: `${subscription.name}: скоро списание`,
            body: `Через ${subscription.reminderDays} дн. спишется ${subscription.amount.toLocaleString("ru-RU")} — проверьте, нужна ли подписка.`,
            data: {
              source: "renewal",
              subscriptionId: subscription.id,
            },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: triggerDate,
            channelId: CHANNEL_ID,
          },
        });
      }),
  );
}

export async function clearRenewalNotifications(): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((notification) => notification.content.data?.source === "renewal")
      .map((notification) =>
        Notifications.cancelScheduledNotificationAsync(notification.identifier),
      ),
  );
}
