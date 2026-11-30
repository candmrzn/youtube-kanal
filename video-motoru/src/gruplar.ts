import type { BolumSahnesi } from "./bolumTipleri";

const ayniHareket = (a: BolumSahnesi, b: BolumSahnesi) =>
  a.tur === "gorsel" &&
  b.tur === "gorsel" &&
  !!a.src &&
  a.src === b.src &&
  (a.sahne.hareket ?? "zoom-in") === (b.sahne.hareket ?? "zoom-in") &&
  JSON.stringify(a.sahne.kadraj ?? null) === JSON.stringify(b.sahne.kadraj ?? null);

/** Aynı görsel/hareket/kadrajı paylaşan ardışık sahneleri tek kesintisiz hareket grubuna bağlar. */
export function hareketGruplari(sahneler: BolumSahnesi[]): BolumSahnesi[] {
  const sonuc = sahneler.map((s) => ({ ...s }));
  let i = 0;
  while (i < sonuc.length) {
    let j = i;
    while (j + 1 < sonuc.length && ayniHareket(sonuc[j], sonuc[j + 1])) j++;
    if (j > i) {
      const toplam = sonuc.slice(i, j + 1).reduce((t, s) => t + s.sure, 0);
      let ofset = 0;
      for (let k = i; k <= j; k++) {
        sonuc[k].grupOfset = ofset;
        sonuc[k].grupSure = toplam;
        ofset += sonuc[k].sure;
      }
    }
    i = j + 1;
  }
  return sonuc;
}

/** Çapraz geçişle girecek sahneleri işaretler: ilk sahne, chapter başı (kararma var) ve grup içi devam hariç. */
export function gecisleriIsaretle(sahneler: BolumSahnesi[], chapterBaslari: number[]): BolumSahnesi[] {
  const baslar = new Set(chapterBaslari);
  // klipler sert kesimle girer: geçiş, klipteki ağız/el hareketini sesten geride bırakır
  return sahneler.map((s, i) => ({ ...s, gecisli: i > 0 && s.tur !== "klip" && !baslar.has(s.ilk) && !(s.grupOfset !== undefined && s.grupOfset > 0) }));
}
