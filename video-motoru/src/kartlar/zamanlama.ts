import { HARF_PER_KARE } from "./sabitler";

export const LISTE_BITIS_ORANI = 0.7;
const ARALIK_KARE = 6; // satırlar arası bekleme (Liste.tsx ile aynı)

/** Liste kartının daktilo hızı: metin sahnenin %70'inde bitsin, varsayılandan yavaş olmasın. */
export function listeHizi(baslik: string, ogeler: string[], sureKare?: number): number {
  if (!sureKare) return HARF_PER_KARE;
  const harf = baslik.length + ogeler.reduce((t, o) => t + o.length + 2, 0);
  const bekleme = 8 + 4 + ARALIK_KARE * ogeler.length;
  const kullanilabilir = Math.max(1, sureKare * LISTE_BITIS_ORANI - bekleme);
  return Math.max(HARF_PER_KARE, harf / kullanilabilir);
}
