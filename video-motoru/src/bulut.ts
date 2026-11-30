import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

/** Bölüm medyasının GitHub Release etiketi. */
export const MEDYA_ETIKETI = (bolum: string) => `medya-${bolum}`;

const KLASORLER = ["gorseller", "klipler", "ses"];
const ATLA = new Set(["_birlesik.wav", ".DS_Store"]);

/** Buluta yüklenecek medya: gorseller/, klipler/, ses/ (alt klasörler dahil). Birleşik ses yeniden üretilir, girmez. */
export function medyaDosyalari(klasor: string): string[] {
  const out: string[] = [];
  const gez = (d: string) => {
    let adlar: string[];
    try {
      adlar = readdirSync(d);
    } catch {
      return;
    }
    for (const ad of adlar) {
      if (ATLA.has(ad) || ad.startsWith(".")) continue;
      const yol = join(d, ad);
      if (statSync(yol).isDirectory()) gez(yol);
      else out.push(relative(klasor, yol));
    }
  };
  for (const k of KLASORLER) gez(join(klasor, k));
  return out;
}
