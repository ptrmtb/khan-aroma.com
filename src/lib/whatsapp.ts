/**
 * Builds WhatsApp deep links. Every inquiry CTA on the site is a prefilled
 * wa.me link — there is no form backend and no server runtime.
 */
export function waLink(number: string, message?: string): string {
  const digits = number.replace(/\D/g, "");

  if (!digits) {
    throw new Error("[whatsapp] Nomor WhatsApp kosong atau tidak valid.");
  }

  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
