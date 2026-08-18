import { useCallback, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  createSubscription,
  DEFAULT_SETTINGS,
  rollChargeForward,
} from "../domain/subscription";
import type {
  Subscription,
  SubscriptionDraft,
  UserSettings,
} from "../domain/subscription";
import {
  clearRenewalNotifications,
  requestReminderPermission,
  syncRenewalNotifications,
} from "../services/notifications";

const SUBSCRIPTIONS_KEY = "@do-spisaniya/subscriptions/v1";
const SETTINGS_KEY = "@do-spisaniya/settings/v1";

type StoreState = {
  subscriptions: Subscription[];
  settings: UserSettings;
  loading: boolean;
  error: string | null;
};

function isSubscription(value: unknown): value is Subscription {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<Subscription>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.amount === "number" &&
    typeof candidate.nextCharge === "string" &&
    typeof candidate.active === "boolean"
  );
}

export function useSubscriptions() {
  const [state, setState] = useState<StoreState>({
    subscriptions: [],
    settings: DEFAULT_SETTINGS,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const [subscriptionsJson, settingsJson] = await Promise.all([
          AsyncStorage.getItem(SUBSCRIPTIONS_KEY),
          AsyncStorage.getItem(SETTINGS_KEY),
        ]);
        if (!mounted) return;

        const parsedSubscriptions: unknown = subscriptionsJson
          ? JSON.parse(subscriptionsJson)
          : [];
        const parsedSettings: Partial<UserSettings> = settingsJson
          ? JSON.parse(settingsJson)
          : {};

        setState({
          subscriptions: Array.isArray(parsedSubscriptions)
            ? parsedSubscriptions.filter(isSubscription)
            : [],
          settings: { ...DEFAULT_SETTINGS, ...parsedSettings },
          loading: false,
          error: null,
        });
      } catch {
        if (!mounted) return;
        setState((current) => ({
          ...current,
          loading: false,
          error: "Не удалось прочитать сохранённые данные",
        }));
      }
    }

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (state.loading) return;

    AsyncStorage.setItem(
      SUBSCRIPTIONS_KEY,
      JSON.stringify(state.subscriptions),
    ).catch(() => {
      setState((current) => ({
        ...current,
        error: "Не удалось сохранить изменения",
      }));
    });
  }, [state.loading, state.subscriptions]);

  useEffect(() => {
    if (state.loading) return;

    AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings)).catch(
      () => {
        setState((current) => ({
          ...current,
          error: "Не удалось сохранить настройки",
        }));
      },
    );
  }, [state.loading, state.settings]);

  useEffect(() => {
    if (state.loading) return;

    if (state.settings.notificationsEnabled) {
      void syncRenewalNotifications(state.subscriptions);
    } else {
      void clearRenewalNotifications();
    }
  }, [
    state.loading,
    state.settings.notificationsEnabled,
    state.subscriptions,
  ]);

  const addSubscription = useCallback((draft: SubscriptionDraft) => {
    setState((current) => ({
      ...current,
      subscriptions: [createSubscription(draft), ...current.subscriptions],
    }));
  }, []);

  const removeSubscription = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      subscriptions: current.subscriptions.filter(
        (subscription) => subscription.id !== id,
      ),
    }));
  }, []);

  const toggleSubscription = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      subscriptions: current.subscriptions.map((subscription) =>
        subscription.id === id
          ? { ...subscription, active: !subscription.active }
          : subscription,
      ),
    }));
  }, []);

  const markAsPaid = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      subscriptions: current.subscriptions.map((subscription) =>
        subscription.id === id
          ? {
              ...subscription,
              nextCharge: rollChargeForward(
                subscription.nextCharge,
                subscription.billingCycle,
              ),
            }
          : subscription,
      ),
    }));
  }, []);

  const finishOnboarding = useCallback(() => {
    setState((current) => ({
      ...current,
      settings: { ...current.settings, onboardingComplete: true },
    }));
  }, []);

  const setCurrency = useCallback((currency: UserSettings["currency"]) => {
    setState((current) => ({
      ...current,
      settings: { ...current.settings, currency },
    }));
  }, []);

  const setNotificationsEnabled = useCallback(
    async (enabled: boolean): Promise<boolean> => {
      if (enabled) {
        const granted = await requestReminderPermission();
        if (!granted) {
          return false;
        }
      }

      setState((current) => ({
        ...current,
        settings: {
          ...current.settings,
          notificationsEnabled: enabled,
        },
      }));
      return true;
    },
    [],
  );

  const clearAll = useCallback(() => {
    setState((current) => ({
      ...current,
      subscriptions: [],
    }));
  }, []);

  return useMemo(
    () => ({
      ...state,
      addSubscription,
      removeSubscription,
      toggleSubscription,
      markAsPaid,
      finishOnboarding,
      setCurrency,
      setNotificationsEnabled,
      clearAll,
    }),
    [
      state,
      addSubscription,
      removeSubscription,
      toggleSubscription,
      markAsPaid,
      finishOnboarding,
      setCurrency,
      setNotificationsEnabled,
      clearAll,
    ],
  );
}
