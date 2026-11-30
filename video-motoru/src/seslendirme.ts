import { existsSync } from "node:fs";
import type { Bolum } from "./sema";

/** Seslendirme aracının tek seferde iyi okuduğu karakter sınırı (Chatterbox ~40 sn üretir; uzun metinde kalite düşer). */
export const PARCA_SINIRI = 300;

export type Parca = { no: string; metin: string; chapter: number; chapter_sonu: boolean; vurgu?: true };

type Dilim = { metin: string; vurgu: boolean };

/** Sahnenin anlatımını vurgu bölümünden böler: "Uzaktan. Boozaaa! Sonra" → [Uzaktan.] [Boozaaa!] [Sonra] */
function dilimler(anlatim: string, vurgu?: string): Dilim[] {
  if (!vurgu) return [{ metin: anlatim, vurgu: false }];
  const i = anlatim.indexOf(vurgu);
  return [
    { metin: anlatim.slice(0, i).trim(), vurgu: false },
    { metin: vurgu.trim(), vurgu: true },
    { metin: anlatim.slice(i + vurgu.length).trim(), vurgu: false },
  ].filter((d) => d.metin);
}

/**
 * Anlatımı sahne sınırlarından, chapter'ı aşmadan ≤ sinir karakterlik parçalara böler.
 * Sahnenin `vurgu` bölümü (ör. bir nida) tek başına bir parça olur ve yüksek duyguyla okunur.
 * Parça n → ses/NN.mp3; hizalama dosyaları sayısal sırayla birleştirir.
 */
export function parcalar(bolum: Pick<Bolum, "sahneler">, sinir = PARCA_SINIRI): Parca[] {
  const ham: { chapter: number; metin: string; vurgu: boolean }[] = [];
  const chapterlar = [...new Set(bolum.sahneler.map((s) => s.chapter))];
  for (const ch of chapterlar) {
    let cur = "";
    const kapat = () => {
      if (cur) ham.push({ chapter: ch, metin: cur, vurgu: false });
      cur = "";
    };
    for (const s of bolum.sahneler.filter((x) => x.chapter === ch)) {
      if (s.anlatim.length > sinir) throw new Error(`${s.id}: anlatım ${s.anlatim.length} karakter, parça sınırı ${sinir}`);
      for (const d of dilimler(s.anlatim, s.vurgu)) {
        if (d.vurgu) {
          kapat();
          ham.push({ chapter: ch, metin: d.metin, vurgu: true });
          continue;
        }
        const aday = `${cur} ${d.metin}`.trim();
        if (cur && aday.length > sinir) {
          kapat();
          cur = d.metin;
        } else cur = aday;
      }
    }
    kapat();
  }
  return ham.map((p, i) => ({
    no: String(i + 1).padStart(2, "0"),
    metin: p.metin,
    chapter: p.chapter,
    chapter_sonu: i === ham.length - 1 || ham[i + 1].chapter !== p.chapter,
    ...(p.vurgu ? { vurgu: true as const } : {}),
  }));
}

const UZANTILAR = ["wav", "mp3", "m4a", "flac"];

/** Taklit edilecek referans ses: önce bölümün ses/referans.*, yoksa kanalın kanal/ses-referans.* dosyası. */
export function referansYolu(klasor: string, proje: string): string | undefined {
  const adaylar = [...UZANTILAR.map((u) => `${klasor}/ses/referans.${u}`), ...UZANTILAR.map((u) => `${proje}/kanal/ses-referans.${u}`)];
  return adaylar.find((y) => existsSync(y));
}
