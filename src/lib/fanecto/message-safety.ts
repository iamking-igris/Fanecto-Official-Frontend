/**
 * Client-side message safety helpers for Fanecto demo.
 * Not a production enforcement boundary — server validation would be required later.
 */

export type MessageRiskKind =
  | "contact_sharing"
  | "external_messaging"
  | "off_platform_payment"
  | "none";

export type MessageRiskSeverity = "none" | "caution" | "high";

export interface MessageSafetyResult {
  requiresWarning: boolean;
  kind: MessageRiskKind;
  severity: MessageRiskSeverity;
  reason: string;
  title: string;
}

const WHITESPACE = /\s+/g;

/** Strip common separators for phone matching without treating currency as phone. */
function normalizeForPhone(text: string) {
  return text.replace(/[()\-.\s]/g, "");
}

/**
 * Nigerian / intl-looking mobiles — avoid matching pure rent amounts and FCT refs.
 */
function hasLikelyPhoneNumber(text: string): boolean {
  // Currency and transaction refs should not count as phones
  const withoutMoney = text
    .replace(/₦\s?[\d,]+/gi, " ")
    .replace(/\bFCT-[A-Z]+-\d+\b/gi, " ")
    .replace(/\b(?:room|floor|flat|unit|apt|apartment)\s*#?\s*\d+\b/gi, " ")
    .replace(/\b(?:ref(?:erence)?|id)\s*[:#]?\s*[\w-]+\b/gi, " ");

  const compact = normalizeForPhone(withoutMoney);

  // 080x / 070x / 090x / 081x etc. local 11-digit
  if (/(?:^|[^\d])0[789]\d{9}(?:[^\d]|$)/.test(compact)) return true;
  // +234 / 234
  if (/(?:^|[^\d])(?:\+?234)[789]\d{9}(?:[^\d]|$)/.test(compact)) return true;
  // spaced Nigerian pattern in original text
  if (/\b0[789]0(?:\s|-)?\d{3}(?:\s|-)?\d{4}\b/.test(withoutMoney)) return true;
  if (/\b0[789]\d(?:\s|-)?\d{3}(?:\s|-)?\d{4}\b/.test(withoutMoney)) return true;

  return false;
}

function hasWhatsAppOrExternalMessenger(text: string): boolean {
  const t = text.toLowerCase();
  if (/wa\.me\/\d+/i.test(text)) return true;
  if (/api\.whatsapp\.com/i.test(text)) return true;
  if (/https?:\/\/(www\.)?whatsapp\.com/i.test(text)) return true;
  if (/\bwhatsapp\b/.test(t) && /\b(me|my|message|msg|chat|call|dm|text|number|on)\b/.test(t)) {
    return true;
  }
  if (/\b(telegram|signal app|t\.me\/)\b/i.test(text) && /\b(message|chat|dm|add|contact)\b/i.test(text)) {
    return true;
  }
  if (/\b(call me|text me|dm me|message me on)\b/i.test(text) && hasLikelyPhoneNumber(text)) {
    return true;
  }
  return false;
}

function hasOffPlatformPaymentAsk(text: string): boolean {
  const t = text.toLowerCase().replace(WHITESPACE, " ");
  const payOutside =
    /\b(pay|transfer|send)\b.{0,40}\b(outside|off|bypass|avoid|skip)\b.{0,20}\bfanecto\b/.test(t) ||
    /\b(don'?t|do not|dont)\b.{0,20}\b(pay|use)\b.{0,20}\bfanecto\b/.test(t);
  const personalAccount =
    /\b(transfer|pay|send)\b.{0,30}\b(rent|money|cash)\b.{0,40}\b(my|personal)\b.{0,15}\b(account|bank|nuban)\b/.test(
      t,
    ) ||
    /\b(account number|acct no|acc no|nuban)\b.{0,20}\d{10}/.test(t) ||
    /\bpay (me|directly|to my)\b.{0,25}\b(bank|account|transfer)\b/.test(t);
  const externalPayLink =
    /\b(paystack\.me|flutterwave|opay\.me|palmpay)\b/i.test(text) &&
    /\b(rent|pay|transfer)\b/i.test(text);

  return payOutside || personalAccount || externalPayLink;
}

/** Educational / harmless mentions should not warn. */
function isLikelyHarmless(text: string): boolean {
  const t = text.toLowerCase();
  // Asking about Fanecto payment is fine
  if (/\b(can i|how (do|can) i|should i)\b.{0,30}\bpay\b.{0,20}\bfanecto\b/.test(t)) return true;
  // Pure amount discussion
  if (/^[^a-z]*the rent is ₦?[\d,]+/i.test(text.trim()) && !hasLikelyPhoneNumber(text)) return true;
  // Only educational whatsapp mention without contact intent
  if (/\bwhatsapp\b/.test(t) && !/\b(me|my number|message me|call me|wa\.me)\b/.test(t) && !hasLikelyPhoneNumber(text)) {
    return true;
  }
  return false;
}

export function analyzeMessageSafety(raw: string): MessageSafetyResult {
  const text = raw.trim();
  if (!text) {
    return {
      requiresWarning: false,
      kind: "none",
      severity: "none",
      reason: "",
      title: "",
    };
  }

  if (isLikelyHarmless(text)) {
    return {
      requiresWarning: false,
      kind: "none",
      severity: "none",
      reason: "",
      title: "",
    };
  }

  if (hasOffPlatformPaymentAsk(text)) {
    return {
      requiresWarning: true,
      kind: "off_platform_payment",
      severity: "high",
      title: "Be careful with off-platform payments",
      reason:
        "This message appears to ask for payment outside Fanecto. A direct transfer or payment through another service may not appear in your Fanecto records. If something goes wrong, we may not be able to verify the transaction or help you recover the money. Whenever the Fanecto payment option is available, use it for the transaction you are arranging.",
    };
  }

  if (hasWhatsAppOrExternalMessenger(text)) {
    return {
      requiresWarning: true,
      kind: "external_messaging",
      severity: "caution",
      title: "Keep your conversation protected",
      reason:
        "Your message looks like it may move the conversation to WhatsApp or another app. We recommend keeping rental conversations on Fanecto so important details stay in one place. If you arrange a payment outside Fanecto, it may not appear in your records, and we may not be able to verify the payment.",
    };
  }

  if (hasLikelyPhoneNumber(text)) {
    return {
      requiresWarning: true,
      kind: "contact_sharing",
      severity: "caution",
      title: "Keep your conversation protected",
      reason:
        "Your message looks like it may share a phone number. We recommend keeping rental conversations here so important details stay in one place. If you arrange a payment outside Fanecto, it may not appear in your Fanecto records, and we may not be able to verify the payment or help resolve a dispute.",
    };
  }

  return {
    requiresWarning: false,
    kind: "none",
    severity: "none",
    reason: "",
    title: "",
  };
}

/** Simple self-checks for demo / unit use without a test runner dependency. */
export function messageSafetySelfCheck(): { name: string; pass: boolean }[] {
  const cases: { name: string; text: string; expectWarn: boolean }[] = [
    { name: "plain rent amount", text: "The rent is ₦450,000.", expectWarn: false },
    { name: "inspection time", text: "The inspection is at 2 PM.", expectWarn: false },
    { name: "floor number", text: "The apartment is on floor 3.", expectWarn: false },
    { name: "room number", text: "The room number is 12.", expectWarn: false },
    { name: "transaction ref", text: "My transaction reference is FCT-RNT-17281.", expectWarn: false },
    { name: "pay through Fanecto", text: "Can I pay through Fanecto?", expectWarn: false },
    { name: "nigerian mobile", text: "Call me on 0803 441 2281", expectWarn: true },
    { name: "wa.me link", text: "Chat on https://wa.me/2348012345678", expectWarn: true },
    { name: "whatsapp invite", text: "Message me on WhatsApp with my number", expectWarn: true },
    {
      name: "off platform rent",
      text: "Transfer the rent to my personal bank account, don't use Fanecto",
      expectWarn: true,
    },
  ];
  return cases.map((c) => {
    const r = analyzeMessageSafety(c.text);
    return { name: c.name, pass: r.requiresWarning === c.expectWarn };
  });
}
