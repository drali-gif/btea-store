import { STORE_WHATSAPP_E164 } from "./whatsapp";

export const STORE_INSTAGRAM_HANDLE = "beta.store.iq";
export const STORE_INSTAGRAM_URL = `https://www.instagram.com/${STORE_INSTAGRAM_HANDLE}/`;

export function storeWhatsAppContactUrl(): string {
  return `https://wa.me/${STORE_WHATSAPP_E164}`;
}
