import {
  BellRing,
  Check,
  LockKeyhole,
  TrendingDown,
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, colors } from "../components/ui";

type Props = {
  onStart: () => void;
  onDemo: () => void;
};

const benefits = [
  {
    icon: BellRing,
    title: "Напомнит заранее",
    text: "Решите, продлевать ли подписку, до списания денег.",
  },
  {
    icon: TrendingDown,
    title: "Покажет реальную сумму",
    text: "Единый месячный и годовой прогноз без таблиц.",
  },
  {
    icon: LockKeyhole,
    title: "Оставит данные у вас",
    text: "Без доступа к банку, почте и истории покупок.",
  },
];

export function OnboardingScreen({ onStart, onDemo }: Props) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        bounces={false}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={["#0D8057", "#07583A"]}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={styles.hero}
        >
          <View style={styles.badge}>
            <Check color={colors.greenDark} size={14} strokeWidth={3} />
            <Text style={styles.badgeText}>Бесплатно · без доступа к банку</Text>
          </View>

          <View style={styles.illustration}>
            <View style={styles.cardBack} />
            <View style={styles.cardFront}>
              <View style={styles.logoMark}>
                <Text style={styles.logoText}>₽</Text>
              </View>
              <View style={styles.illustrationLines}>
                <View style={styles.lineLong} />
                <View style={styles.lineShort} />
              </View>
              <View style={styles.savedPill}>
                <TrendingDown color={colors.greenDark} size={14} />
                <Text style={styles.savedPillText}>−1 590 ₽</Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.copy}>
          <Text style={styles.kicker}>ДО СПИСАНИЯ</Text>
          <Text style={styles.title}>
            Не отдавайте деньги забытым подпискам
          </Text>
          <Text style={styles.subtitle}>
            Все продления в одном месте, понятный прогноз расходов и спокойное
            решение до оплаты.
          </Text>
        </View>

        <View style={styles.benefits}>
          {benefits.map(({ icon: Icon, title, text }) => (
            <View key={title} style={styles.benefit}>
              <View style={styles.benefitIcon}>
                <Icon color={colors.green} size={21} strokeWidth={2.3} />
              </View>
              <View style={styles.benefitCopy}>
                <Text style={styles.benefitTitle}>{title}</Text>
                <Text style={styles.benefitText}>{text}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <Button label="Начать контроль" onPress={onStart} />
          <Button
            label="Посмотреть на примере"
            onPress={onDemo}
            variant="ghost"
          />
        </View>

        <Text style={styles.footnote}>
          Никаких скрытых списаний. Основные функции останутся бесплатными.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
  },
  hero: {
    height: 252,
    borderRadius: 32,
    padding: 18,
    overflow: "hidden",
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    backgroundColor: "#DDF7E8",
    paddingHorizontal: 11,
    paddingVertical: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  badgeText: {
    color: colors.greenDark,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "700",
  },
  illustration: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ translateY: 12 }],
  },
  cardBack: {
    position: "absolute",
    width: 232,
    height: 116,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.18)",
    transform: [{ rotate: "7deg" }, { translateX: 14 }],
  },
  cardFront: {
    width: 238,
    height: 124,
    borderRadius: 24,
    backgroundColor: colors.white,
    padding: 18,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 7,
  },
  logoMark: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.mint,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    color: colors.greenDark,
    fontSize: 21,
    fontWeight: "900",
  },
  illustrationLines: {
    flex: 1,
    paddingTop: 7,
    gap: 8,
  },
  lineLong: {
    width: "80%",
    height: 8,
    borderRadius: 99,
    backgroundColor: "#DCE6E1",
  },
  lineShort: {
    width: "52%",
    height: 7,
    borderRadius: 99,
    backgroundColor: "#EDF2EF",
  },
  savedPill: {
    position: "absolute",
    right: 18,
    bottom: 16,
    borderRadius: 12,
    backgroundColor: colors.mint,
    paddingHorizontal: 10,
    paddingVertical: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  savedPillText: {
    color: colors.greenDark,
    fontSize: 13,
    fontWeight: "800",
  },
  copy: {
    marginTop: 30,
  },
  kicker: {
    color: colors.green,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  title: {
    marginTop: 7,
    color: colors.ink,
    fontSize: 34,
    lineHeight: 38,
    fontWeight: "900",
    letterSpacing: -1.1,
  },
  subtitle: {
    marginTop: 12,
    color: colors.muted,
    fontSize: 16,
    lineHeight: 23,
  },
  benefits: {
    marginTop: 26,
    gap: 16,
  },
  benefit: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  benefitIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: colors.mint,
    alignItems: "center",
    justifyContent: "center",
  },
  benefitCopy: {
    flex: 1,
  },
  benefitTitle: {
    color: colors.ink,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: "800",
  },
  benefitText: {
    marginTop: 2,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  actions: {
    marginTop: 30,
    gap: 10,
  },
  footnote: {
    marginTop: 16,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
    textAlign: "center",
  },
});
