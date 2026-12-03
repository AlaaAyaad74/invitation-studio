/**
 * Where every order / contact button on the site sends people.
 *
 * To move all buttons to WhatsApp later: fill in `whatsappContact` below,
 * uncomment it, and set `primaryContact = whatsappContact`. The Meta Pixel
 * picks the channel up from the link itself, so tracking keeps working.
 */
import type { Lang } from "@/lib/i18n";
import type { ContactChannel } from "@/lib/metaPixel";
// import { whatsappUrl } from "@/lib/whatsapp";

export type ContactOption = {
  channel: ContactChannel;
  href: string;
  /** Short call to action for general contact buttons. */
  label: string;
  /**
   * Chat link with the message already typed in. Instagram DM links cannot
   * carry a message, so Instagram leaves this out and the order buttons copy
   * the message for the visitor to paste instead.
   */
  withMessage?: (text: string) => string;
};

/**
 * Instagram's official DM link. Unlike instagram.com/m/..., it works in every
 * browser and hands off to the Instagram app on iOS / Android.
 */
export const INSTAGRAM_DM_URL = "https://ig.me/m/invitation.studio0";

export const instagramContact: ContactOption = {
  channel: "instagram",
  href: INSTAGRAM_DM_URL,
  label: "Message us on Instagram",
};

// export const whatsappContact: ContactOption = {
//   channel: "whatsapp",
//   // Number in international format, no "+" or spaces (Egypt: 20...).
//   href: whatsappUrl("20XXXXXXXXXX", "أهلاً، عايز أعرف تفاصيل دعوات الفرح"),
//   label: "Chat with us on WhatsApp",
//   withMessage: (text) => whatsappUrl("20XXXXXXXXXX", text),
// };

/** The channel every order / contact button uses. */
export const primaryContact: ContactOption = instagramContact;

/** What an order button orders: drives its label and the message sent. */
export type OrderKind = "template" | "video" | "photo";

/**
 * Price list in EGP. Templates have one fixed price; a custom design starts
 * at its price and is quoted after the chat.
 */
export const prices = {
  photo: 50,
  video: 150,
  template: 300,
  custom: 400,
} as const satisfies Record<OrderKind | "custom", number>;

/**
 * Site-wide sale: every price shows the list price struck through and the
 * discounted price beside it. Each visitor gets a 3-day 12-hour countdown, started on
 * their first visit and restarted once it runs out (see OfferModal).
 */
export const offer = {
  percent: 50,
  durationMs: (3 * 24 + 12) * 60 * 60 * 1000, // 3 days 12 hours
} as const;

/** Price after the sale discount, in EGP. */
export function salePrice(item: keyof typeof prices) {
  return Math.round((prices[item] * (100 - offer.percent)) / 100);
}

/** Labels for the contact, order and price UI, per language. */
export const contactCopy = {
  en: {
    contactLabel: "Message us on Instagram",
    startCustom: "Start custom",
    customServices: "Custom services",
    requestQuote: "Request a custom quote",
    orderLabels: {
      template: "Order this template",
      video: "Order this video",
      photo: "Order this design",
    },
    order: "Order",
    pricesFrom: "Prices start from",
    from: "From",
    price: "Price",
    customFrom: "Custom designs from",
    currency: "EGP",
    was: "Was",
    now: "now",
  },
  ar: {
    contactLabel: "كلمونا على إنستجرام",
    startCustom: "اطلب دعوتك",
    customServices: "تصميم مخصوص",
    requestQuote: "اعرف السعر",
    orderLabels: {
      template: "اطلب التصميم ده",
      video: "اطلب الفيديو ده",
      photo: "اطلب التصميم ده",
    },
    order: "اطلب",
    pricesFrom: "الأسعار تبدأ من",
    from: "يبدأ من",
    price: "السعر",
    customFrom: "التصميم المخصوص يبدأ من",
    currency: "جنيه",
    was: "بدل",
    now: "دلوقتي",
  },
} as const satisfies Record<Lang, { orderLabels: Record<OrderKind, string> } & Record<string, unknown>>;

/** Button labels used by the order / contact buttons (English). */
export const ctaLabels = {
  startCustom: contactCopy.en.startCustom,
  customServices: contactCopy.en.customServices,
  requestQuote: contactCopy.en.requestQuote,
} as const;

export const orderLabels: Record<OrderKind, string> = contactCopy.en.orderLabels;

/** The message the visitor sends us from an order button. */
export function orderMessage(kind: OrderKind, name: string, url: string, lang: Lang = "en") {
  if (lang === "ar") {
    const item = {
      template: `تصميم الدعوة "${name}"`,
      video: `فيديو دعوة زي "${name}"`,
      photo: `صورة دعوة زي "${name}"`,
    }[kind];
    return `أهلًا استوديو الدعوات! حابين نطلب ${item}.\n${url}`;
  }
  const item = {
    template: `the "${name}" invitation template`,
    video: `an invitation video like "${name}"`,
    photo: `an invitation photo like "${name}"`,
  }[kind];
  return `Hi Invitation Studio! I'd like to order ${item}.\n${url}`;
}

/** Starting price, shown as one line (no pricing table). */
export const startingPriceAmount = String(salePrice("photo"));
/** Starting price before the sale, shown struck through. */
export const startingPriceWas = String(prices.photo);
export const startingPriceCurrency = "EGP";
export const startingPrice = `Prices start from ${startingPriceAmount} ${startingPriceCurrency}`;

/** "150 EGP" / "150 جنيه": one item's price after the sale discount. */
export function formatPrice(item: keyof typeof prices, lang: Lang) {
  return `${salePrice(item)} ${contactCopy[lang].currency}`;
}

/** "300 EGP" / "300 جنيه": one item's list price, shown struck through. */
export function formatOriginalPrice(item: keyof typeof prices, lang: Lang) {
  return `${prices[item]} ${contactCopy[lang].currency}`;
}

/**
 * Props for an <a> that opens the contact chat in a new tab.
 * `data-meta-cta` tells the Meta Pixel this is one of our own contact links
 * (never a couple's RSVP link inside a template demo).
 */
export function contactLinkProps(contact: ContactOption = primaryContact) {
  return {
    href: contact.href,
    target: "_blank",
    rel: "noopener noreferrer",
    "data-meta-cta": "",
  } as const;
}
