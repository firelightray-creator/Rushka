import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { CalendarDays, X } from "lucide-react-native";

import {
  BILLING_CYCLES,
  CATEGORIES,
  daysUntil,
  toLocalDateString,
  USAGE_LEVELS,
} from "../domain/subscription";
import type {
  BillingCycle,
  Category,
  SubscriptionDraft,
  UsageLevel,
} from "../domain/subscription";
import {
  categoryEmoji,
  categoryLabels,
  shortCycleLabels,
  usageLabels,
} from "../lib/format";
import { Button, Chip, colors } from "./ui";

type Props = {
  visible: boolean;
  onClose: () => void;
  onSave: (draft: SubscriptionDraft) => void;
};

function futureDate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toLocalDateString(date);
}

export function AddSubscriptionModal({
  visible,
  onClose,
  onSave,
}: Props) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [billingCycle, setBillingCycle] =
    useState<BillingCycle>("monthly");
  const [nextCharge, setNextCharge] = useState(() => futureDate(7));
  const [category, setCategory] = useState<Category>("entertainment");
  const [usage, setUsage] = useState<UsageLevel>("often");
  const [reminderDays, setReminderDays] = useState(3);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setName("");
    setAmount("");
    setBillingCycle("monthly");
    setNextCharge(futureDate(7));
    setCategory("entertainment");
    setUsage("often");
    setReminderDays(3);
    setSubmitted(false);
  }, [visible]);

  const numericAmount = Number(amount.replace(",", "."));
  const nameValid = name.trim().length >= 2;
  const amountValid = Number.isFinite(numericAmount) && numericAmount > 0;
  const dateValid =
    Number.isFinite(daysUntil(nextCharge)) && daysUntil(nextCharge) >= 0;
  const formValid = nameValid && amountValid && dateValid;

  function save() {
    setSubmitted(true);
    if (!formValid) return;

    onSave({
      name: name.trim(),
      amount: numericAmount,
      billingCycle,
      nextCharge,
      category,
      usage,
      reminderDays,
    });
    onClose();
  }

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.keyboardView}
      >
        <Pressable
          accessibilityLabel="Закрыть форму"
          onPress={onClose}
          style={styles.backdrop}
        />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.sheetHeader}>
            <View>
              <Text style={styles.title}>Новая подписка</Text>
              <Text style={styles.subtitle}>
                Займёт меньше минуты
              </Text>
            </View>
            <Pressable
              accessibilityLabel="Закрыть"
              accessibilityRole="button"
              onPress={onClose}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.pressed,
              ]}
            >
              <X color={colors.ink} size={21} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.form}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.field}>
              <Text style={styles.label}>Название</Text>
              <TextInput
                accessibilityLabel="Название подписки"
                autoCapitalize="sentences"
                autoCorrect={false}
                onChangeText={setName}
                placeholder="Например, музыка или облако"
                placeholderTextColor="#96A39C"
                returnKeyType="next"
                style={[
                  styles.input,
                  submitted && !nameValid && styles.inputError,
                ]}
                value={name}
              />
              {submitted && !nameValid && (
                <Text style={styles.error}>Введите хотя бы 2 символа</Text>
              )}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Сумма списания</Text>
              <TextInput
                accessibilityLabel="Сумма списания"
                inputMode="decimal"
                keyboardType="decimal-pad"
                onChangeText={setAmount}
                placeholder="499"
                placeholderTextColor="#96A39C"
                style={[
                  styles.input,
                  submitted && !amountValid && styles.inputError,
                ]}
                value={amount}
              />
              {submitted && !amountValid && (
                <Text style={styles.error}>Укажите сумму больше нуля</Text>
              )}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Как часто списывают</Text>
              <View style={styles.chips}>
                {BILLING_CYCLES.map((cycle) => (
                  <Chip
                    key={cycle}
                    label={shortCycleLabels[cycle]}
                    onPress={() => setBillingCycle(cycle)}
                    selected={billingCycle === cycle}
                  />
                ))}
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Следующее списание</Text>
              <View style={styles.inputWithIcon}>
                <CalendarDays color={colors.muted} size={19} />
                <TextInput
                  accessibilityHint="Введите дату в формате год, месяц, день"
                  accessibilityLabel="Дата следующего списания"
                  inputMode="numeric"
                  onChangeText={setNextCharge}
                  placeholder="2026-09-01"
                  placeholderTextColor="#96A39C"
                  style={styles.dateInput}
                  value={nextCharge}
                />
              </View>
              <View style={styles.quickDates}>
                {[
                  { days: 1, label: "Завтра" },
                  { days: 7, label: "+7 дней" },
                  { days: 30, label: "+30 дней" },
                ].map((option) => (
                  <Pressable
                    key={option.days}
                    onPress={() => setNextCharge(futureDate(option.days))}
                    style={({ pressed }) => [
                      styles.quickDate,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.quickDateText}>{option.label}</Text>
                  </Pressable>
                ))}
              </View>
              {submitted && !dateValid && (
                <Text style={styles.error}>
                  Нужна сегодняшняя или будущая дата в формате ГГГГ-ММ-ДД
                </Text>
              )}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Категория</Text>
              <View style={styles.chips}>
                {CATEGORIES.map((item) => (
                  <Chip
                    icon={<Text>{categoryEmoji[item]}</Text>}
                    key={item}
                    label={categoryLabels[item]}
                    onPress={() => setCategory(item)}
                    selected={category === item}
                  />
                ))}
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Как часто пользуетесь</Text>
              <View style={styles.chips}>
                {USAGE_LEVELS.map((item) => (
                  <Chip
                    key={item}
                    label={usageLabels[item]}
                    onPress={() => setUsage(item)}
                    selected={usage === item}
                  />
                ))}
              </View>
              <Text style={styles.hint}>
                Это нужно только для подсказок об экономии.
              </Text>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Напомнить заранее</Text>
              <View style={styles.chips}>
                {[1, 3, 7].map((days) => (
                  <Chip
                    key={days}
                    label={`${days} дн.`}
                    onPress={() => setReminderDays(days)}
                    selected={reminderDays === days}
                  />
                ))}
              </View>
            </View>

            <Button
              label="Сохранить подписку"
              onPress={save}
            />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(9, 29, 20, 0.45)",
  },
  sheet: {
    width: "100%",
    maxWidth: 620,
    maxHeight: "94%",
    alignSelf: "center",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: colors.background,
    paddingTop: 8,
    overflow: "hidden",
  },
  handle: {
    width: 40,
    height: 5,
    alignSelf: "center",
    borderRadius: 99,
    backgroundColor: "#C8D2CD",
  },
  sheetHeader: {
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    color: colors.ink,
    fontSize: 23,
    lineHeight: 28,
    fontWeight: "900",
    letterSpacing: -0.4,
  },
  subtitle: {
    marginTop: 2,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 16,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  form: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 35,
    gap: 23,
  },
  field: {
    gap: 9,
  },
  label: {
    color: colors.ink,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: "800",
  },
  input: {
    minHeight: 53,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: 15,
    color: colors.ink,
    fontSize: 16,
  },
  inputWithIcon: {
    minHeight: 53,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dateInput: {
    flex: 1,
    height: 51,
    color: colors.ink,
    fontSize: 16,
  },
  inputError: {
    borderColor: colors.red,
  },
  error: {
    color: colors.red,
    fontSize: 11,
    lineHeight: 15,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  quickDates: {
    flexDirection: "row",
    gap: 8,
  },
  quickDate: {
    borderRadius: 10,
    backgroundColor: colors.mint,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  quickDateText: {
    color: colors.greenDark,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "700",
  },
  hint: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 14,
  },
  pressed: {
    opacity: 0.7,
  },
});
