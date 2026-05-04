/**
 * Normalize phone number to E.164 format
 * E.164 format: +[country code][number]
 * Example: +923001234567
 */
export function normalizePhone(phone: string): string {
  // Remove all non-digit characters except +
  let cleaned = phone.replace(/[^\d+]/g, "");

  // If starts with 00, replace with +
  if (cleaned.startsWith("00")) {
    cleaned = "+" + cleaned.substring(2);
  }

  // If doesn't start with +, assume Pakistan (+92)
  if (!cleaned.startsWith("+")) {
    // Remove leading 0 if present
    if (cleaned.startsWith("0")) {
      cleaned = cleaned.substring(1);
    }
    cleaned = "+92" + cleaned;
  }

  return cleaned;
}

/**
 * Validate phone number format
 */
export function isValidPhone(phone: string): boolean {
  const normalized = normalizePhone(phone);
  // E.164 format: + followed by 1-15 digits
  return /^\+\d{1,15}$/.test(normalized);
}

/**
 * Format phone number for display
 * Example: +923001234567 -> +92 300 1234567
 */
export function formatPhone(phone: string): string {
  const normalized = normalizePhone(phone);

  // Pakistan format: +92 3XX XXXXXXX
  if (normalized.startsWith("+92")) {
    const number = normalized.substring(3);
    if (number.length === 10) {
      return `+92 ${number.substring(0, 3)} ${number.substring(3)}`;
    }
  }

  return normalized;
}

/**
 * Mask phone number for privacy
 * Example: +923001234567 -> +92300****567
 */
export function maskPhone(phone: string): string {
  const normalized = normalizePhone(phone);

  if (normalized.length < 8) {
    return normalized;
  }

  const start = normalized.substring(0, normalized.length - 7);
  const end = normalized.substring(normalized.length - 3);
  return `${start}****${end}`;
}
