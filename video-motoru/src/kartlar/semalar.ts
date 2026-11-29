import { z } from "zod";
import type { Kart, KartTuru } from "../sema";

export const kartVeriSemalari = {
  takvim: z.object({ ay: z.string().min(1), yil: z.number().int(), gun: z.number().int().min(1).max(31).optional() }),
  "zaman-cizgisi": z.object({ bas: z.string().min(1), son: z.string().min(1), etiket: z.string().optional() }),
  ucret: z.object({ tutar: z.string().min(1), donem: z.string().min(1), bugun: z.string().min(1), aciklama: z.string().min(1) }),
  cubuk: z.object({
    birim: z.string().min(1),
    ogeler: z.array(z.object({ ad: z.string().min(1), deger: z.number().nonnegative(), vurgu: z.boolean().optional() })).min(1).max(6),
  }),
  saat: z.object({ bas: z.string().regex(/^\d{2}:\d{2}$/), son: z.string().regex(/^\d{2}:\d{2}$/), etiket: z.string().min(1) }),
  rota: z.object({ duraklar: z.array(z.string().min(1)).min(2).max(8) }),
  liste: z.object({ baslik: z.string().min(1), ogeler: z.array(z.string().min(1)).min(1).max(6) }),
} satisfies Record<KartTuru, z.ZodType>;

export type KartVerisi<T extends KartTuru> = z.infer<(typeof kartVeriSemalari)[T]>;

export function kartDogrula(kart: Kart): Kart {
  const sema = kartVeriSemalari[kart.tur];
  if (!sema) throw new Error(`bilinmeyen kart türü: ${kart.tur}`);
  const r = sema.safeParse(kart.veri);
  if (!r.success) throw new Error(`${kart.tur} kartı geçersiz: ${r.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
  return kart;
}
