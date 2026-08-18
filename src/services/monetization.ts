import { Platform } from "react-native";

export type PartnerOffer = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
  url: string;
};

function safeHttpsUrl(value: string | undefined): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

const offerSlots = [
  {
    id: "primary",
    eyebrow: process.env.EXPO_PUBLIC_PARTNER_1_EYEBROW ?? "Партнёр",
    title: process.env.EXPO_PUBLIC_PARTNER_1_TITLE ?? "",
    description: process.env.EXPO_PUBLIC_PARTNER_1_DESCRIPTION ?? "",
    cta: process.env.EXPO_PUBLIC_PARTNER_1_CTA ?? "Посмотреть",
    url: safeHttpsUrl(process.env.EXPO_PUBLIC_PARTNER_1_URL),
  },
  {
    id: "secondary",
    eyebrow: process.env.EXPO_PUBLIC_PARTNER_2_EYEBROW ?? "Партнёр",
    title: process.env.EXPO_PUBLIC_PARTNER_2_TITLE ?? "",
    description: process.env.EXPO_PUBLIC_PARTNER_2_DESCRIPTION ?? "",
    cta: process.env.EXPO_PUBLIC_PARTNER_2_CTA ?? "Посмотреть",
    url: safeHttpsUrl(process.env.EXPO_PUBLIC_PARTNER_2_URL),
  },
];

export const partnerOffers: PartnerOffer[] = offerSlots
  .filter(
    (offer): offer is typeof offer & { url: string } =>
      Boolean(offer.url && offer.title && offer.description),
  )
  .map((offer) => ({
    id: offer.id,
    eyebrow: offer.eyebrow,
    title: offer.title,
    description: offer.description,
    cta: offer.cta,
    url: offer.url,
  }));

export const proCheckoutUrl =
  Platform.OS === "web"
    ? safeHttpsUrl(process.env.EXPO_PUBLIC_PRO_CHECKOUT_URL)
    : null;
