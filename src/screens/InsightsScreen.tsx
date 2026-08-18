import {
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  Crown,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  TrendingDown,
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { SubscriptionCard } from "../components/SubscriptionCard";
import { Card, colors, SectionHeader } from "../components/ui";
import type {
  Category,
  Subscription,
  UserSettings,
} from "../domain/subscription";
import {
  CATEGORIES,
  monthlyEquivalent,
  monthlyTotal,
  savingsCandidates,
} from "../domain/subscription";
import { categoryLabels, formatMoney } from "../lib/format";
import {
  partnerOffers,
  proCheckoutUrl,
} from "../services/monetization";

type Props = {
  subscriptions: Subscription[];
  settings: UserSettings;
  onOpen: (subscription: Subscription) => void;
};

function categoryTotals(subscriptions: Subscription[]) {
  const totals = CATEGORIES.map((category) => ({
    category,
    amount: subscriptions
      .filter(
        (subscription) =>
          subscription.active && subscription.category === category,
      )
      .reduce(
        (sum, subscription) =>
          sum +
          monthlyEquivalent(subscription.amount, subscription.billingCycle),
        0,
      ),
  }));

  return totals
    .filter((item) => item.amount > 0)
    .sort((left, right) => right.amount - left.amount);
}

const categoryColors: Record<Category, string> = {
  entertainment: "#0E7A53",
  work: "#49A77F",
  health: "#F3BE50",
  education: "#5E8ED4",
  finance: "#D87858",
  other: "#99A8A0",
};

export function InsightsScreen({
  subscriptions,
  settings,
  onOpen,
}: Props) {
  const monthly = monthlyTotal(subscriptions);
  const candidates = savingsCandidates(subscriptions);
  const potentialMonthly = monthlyTotal(candidates);
  const categories = categoryTotals(subscriptions);
  const maximumCategory = categories[0]?.amount ?? 1;

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>УМНАЯ СВОДКА</Text>
        <Text style={styles.title}>Где можно сэкономить</Text>
        <Text style={styles.subtitle}>
          Решения только на основе данных, которые вы добавили сами.
        </Text>
      </View>

      <LinearGradient
        colors={
          candidates.length > 0
            ? ["#FFF1CD", "#FFE4A4"]
            : ["#E5F7EE", "#CBEEDB"]
        }
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.potentialCard}
      >
        <View style={styles.potentialIcon}>
          {candidates.length > 0 ? (
            <TrendingDown color={colors.greenDark} size={25} />
          ) : (
            <CheckCircle2 color={colors.greenDark} size={25} />
          )}
        </View>
        <Text style={styles.potentialLabel}>
          {candidates.length > 0
            ? "Потенциальная экономия"
            : "Явных переплат не найдено"}
        </Text>
        <Text style={styles.potentialValue}>
          {candidates.length > 0
            ? `${formatMoney(potentialMonthly, settings.currency)} / мес`
            : "Всё под контролем"}
        </Text>
        <Text style={styles.potentialText}>
          {candidates.length > 0
            ? `Если отключить ${candidates.length} редко используемую подписку, за год останется ${formatMoney(potentialMonthly * 12, settings.currency)}.`
            : "Отмечайте реальную частоту использования — рекомендации станут точнее."}
        </Text>
      </LinearGradient>

      {categories.length > 0 && (
        <>
          <SectionHeader title="Структура расходов" />
          <Card>
            <View style={styles.totalLine}>
              <Text style={styles.totalLabel}>Всего за месяц</Text>
              <Text style={styles.totalValue}>
                {formatMoney(monthly, settings.currency)}
              </Text>
            </View>
            <View style={styles.categoryList}>
              {categories.map(({ category, amount }) => (
                <View key={category} style={styles.categoryRow}>
                  <View style={styles.categoryLabels}>
                    <Text style={styles.categoryName}>
                      {categoryLabels[category]}
                    </Text>
                    <Text style={styles.categoryAmount}>
                      {formatMoney(amount, settings.currency)}
                    </Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barValue,
                        {
                          backgroundColor: categoryColors[category],
                          width: `${Math.max(8, (amount / maximumCategory) * 100)}%`,
                        },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
          </Card>
        </>
      )}

      {candidates.length > 0 && (
        <>
          <SectionHeader title="Проверьте в первую очередь" />
          <View style={styles.candidateList}>
            {candidates.map((subscription) => (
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

      <SectionHeader title="Правило 30 дней" />
      <Card style={styles.ruleCard}>
        <View style={styles.ruleIcon}>
          <Lightbulb color={colors.greenDark} size={22} />
        </View>
        <View style={styles.ruleCopy}>
          <Text style={styles.ruleTitle}>
            Не пользовались месяц — поставьте на паузу
          </Text>
          <Text style={styles.ruleText}>
            Возобновить нужный сервис обычно проще, чем каждый месяц платить «на
            всякий случай».
          </Text>
        </View>
      </Card>

      {partnerOffers.length > 0 && (
        <>
          <SectionHeader title="Выгодные предложения" />
          <Text style={styles.disclosure}>
            Партнёрские ссылки могут приносить владельцу приложения комиссию.
            Цена для пользователя не меняется.
          </Text>
          <View style={styles.offerList}>
            {partnerOffers.map((offer) => (
              <Pressable
                accessibilityHint="Откроется сайт партнёра"
                accessibilityRole="link"
                key={offer.id}
                onPress={() => void Linking.openURL(offer.url)}
                style={({ pressed }) => [
                  styles.offerCard,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.offerTop}>
                  <View style={styles.partnerBadge}>
                    <BadgeCheck color={colors.green} size={14} />
                    <Text style={styles.partnerBadgeText}>{offer.eyebrow}</Text>
                  </View>
                  <ArrowUpRight color={colors.greenDark} size={20} />
                </View>
                <Text style={styles.offerTitle}>{offer.title}</Text>
                <Text style={styles.offerDescription}>{offer.description}</Text>
                <Text style={styles.offerCta}>{offer.cta} →</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      {proCheckoutUrl && (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (proCheckoutUrl) {
              void Linking.openURL(proCheckoutUrl);
            }
          }}
          style={({ pressed }) => [
            styles.proCard,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.proIcon}>
            <Crown color="#6A4710" size={22} />
          </View>
          <View style={styles.proCopy}>
            <View style={styles.proTitleLine}>
              <Text style={styles.proTitle}>До списания Pro</Text>
              <View style={styles.proBadge}>
                <Sparkles color="#6A4710" size={11} />
                <Text style={styles.proBadgeText}>Поддержать</Text>
              </View>
            </View>
            <Text style={styles.proText}>
              Экспорт, семейный доступ и история изменения цен.
            </Text>
          </View>
          <ArrowUpRight color="#6A4710" size={20} />
        </Pressable>
      )}

      <View style={styles.ethics}>
        <ShieldCheck color={colors.green} size={17} />
        <Text style={styles.ethicsText}>
          Рекомендации не используют банковские данные и не продаются рекламным
          сетям.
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
    paddingTop: 20,
    paddingBottom: 128,
  },
  header: {
    marginBottom: 20,
  },
  eyebrow: {
    color: colors.green,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  title: {
    marginTop: 5,
    color: colors.ink,
    fontSize: 29,
    lineHeight: 34,
    fontWeight: "900",
    letterSpacing: -0.8,
  },
  subtitle: {
    marginTop: 7,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  potentialCard: {
    borderRadius: 28,
    padding: 20,
  },
  potentialIcon: {
    width: 48,
    height: 48,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  potentialLabel: {
    marginTop: 17,
    color: colors.greenDark,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: "700",
  },
  potentialValue: {
    marginTop: 3,
    color: colors.ink,
    fontSize: 29,
    lineHeight: 35,
    fontWeight: "900",
    letterSpacing: -0.6,
  },
  potentialText: {
    marginTop: 8,
    color: "#455C51",
    fontSize: 13,
    lineHeight: 19,
  },
  totalLine: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 12,
  },
  totalLabel: {
    color: colors.muted,
    fontSize: 13,
  },
  totalValue: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "900",
  },
  categoryList: {
    marginTop: 21,
    gap: 17,
  },
  categoryRow: {
    gap: 8,
  },
  categoryLabels: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  categoryName: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: "700",
  },
  categoryAmount: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "600",
  },
  barTrack: {
    height: 8,
    borderRadius: 99,
    backgroundColor: colors.background,
    overflow: "hidden",
  },
  barValue: {
    height: "100%",
    borderRadius: 99,
  },
  candidateList: {
    gap: 10,
  },
  ruleCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 13,
  },
  ruleIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.amberSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  ruleCopy: {
    flex: 1,
  },
  ruleTitle: {
    color: colors.ink,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: "800",
  },
  ruleText: {
    marginTop: 5,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  disclosure: {
    marginTop: -5,
    marginBottom: 11,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
  },
  offerList: {
    gap: 10,
  },
  offerCard: {
    borderRadius: 23,
    borderWidth: 1,
    borderColor: colors.mintStrong,
    backgroundColor: "#F6FCF8",
    padding: 18,
  },
  offerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  partnerBadge: {
    borderRadius: 999,
    backgroundColor: colors.mint,
    paddingHorizontal: 9,
    paddingVertical: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  partnerBadgeText: {
    color: colors.greenDark,
    fontSize: 10,
    fontWeight: "800",
  },
  offerTitle: {
    marginTop: 14,
    color: colors.ink,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: "900",
  },
  offerDescription: {
    marginTop: 5,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  offerCta: {
    marginTop: 13,
    color: colors.green,
    fontSize: 13,
    fontWeight: "800",
  },
  proCard: {
    marginTop: 25,
    borderRadius: 24,
    backgroundColor: "#F9DE9E",
    padding: 17,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  proIcon: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.48)",
    alignItems: "center",
    justifyContent: "center",
  },
  proCopy: {
    flex: 1,
  },
  proTitleLine: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 7,
  },
  proTitle: {
    color: "#50360D",
    fontSize: 15,
    fontWeight: "900",
  },
  proBadge: {
    borderRadius: 99,
    backgroundColor: "rgba(255,255,255,0.45)",
    paddingHorizontal: 7,
    paddingVertical: 3,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  proBadgeText: {
    color: "#6A4710",
    fontSize: 9,
    fontWeight: "800",
  },
  proText: {
    marginTop: 4,
    color: "#72572A",
    fontSize: 11,
    lineHeight: 15,
  },
  ethics: {
    marginTop: 25,
    marginHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  ethicsText: {
    flexShrink: 1,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 14,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.75,
  },
});
