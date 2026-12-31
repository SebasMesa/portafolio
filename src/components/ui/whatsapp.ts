/** Arma el enlace de WhatsApp con el mensaje inicial ya escrito. */
export function buildWhatsAppUrl(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
