import { existsSync } from "node:fs";
import { extname } from "node:path";
import { gorselYolu } from "./varliklar";
import type { Bolum } from "./sema";

/** Kaggle notebook'una giden bir klip işi. gorsel: veri paketi içindeki göreli yol. */
export type KlipIsi = { id: string; gorsel: string; kaynak: string; prompt: string };

/** Açık modele (LTX-Video) giden promptun sonuna eklenen stil cümlesi. Flow'daki "aynı stili koru" yerine geçer. */
export const KLIP_STILI =
  "Hand-painted gouache illustration with visible brush texture and paper grain, muted slate blue, teal and cream palette, soft painted edges. Subtle, natural motion.";

const temizle = (s: string) =>
  s
    .replace(/Keep the exact illustration style\.?/gi, "")
    .replace(/Main subject centered in the frame\.?/gi, "")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Hareket önce gelir (T5 uzun promptu sondan keser), sonra sahnenin görsel tarifi, en sonda stil.
 * LTX-Video ayrıntılı sahne tarifiyle daha tutarlı çalışır.
 */
export function klipPromptu(klipPrompt: string, sahnePrompt?: string): string {
  return [temizle(klipPrompt), sahnePrompt ? temizle(sahnePrompt) : "", KLIP_STILI].filter(Boolean).join(" ");
}

/** klip_prompt'u olan sahneler. hepsi=false ise klipler/ altında klibi zaten olanlar atlanır. */
export function klipIsleri(bolum: Bolum, klasor: string, hepsi = false): { isler: KlipIsi[]; uyarilar: string[] } {
  const isler: KlipIsi[] = [];
  const uyarilar: string[] = [];
  const sahneler = new Map(bolum.sahneler.map((s) => [s.id, s]));
  for (const s of bolum.sahneler) {
    if (!s.klip_prompt) continue;
    if (!hepsi && existsSync(`${klasor}/klipler/${s.id}.mp4`)) continue;
    const kimlik = s.gorsel ?? s.id;
    const kaynak = gorselYolu(klasor, kimlik);
    if (!kaynak) {
      uyarilar.push(`${s.id}: görsel yok (${kimlik}) — atlandı`);
      continue;
    }
    isler.push({
      id: s.id,
      gorsel: `gorseller/${s.id}${extname(kaynak).toLowerCase()}`,
      kaynak,
      prompt: klipPromptu(s.klip_prompt, sahneler.get(kimlik)?.prompt),
    });
  }
  return { isler, uyarilar };
}
