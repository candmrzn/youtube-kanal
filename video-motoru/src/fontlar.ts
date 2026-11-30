import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const BASLIK_FONT = "Zilla Slab";
export const DAKTILO_FONT = "Courier Prime";
export const EL_YAZISI_FONT = "Caveat"; // bilgi kartları: el yazısı not

// fontsource alt küme aralıkları: latin (ı dahil) + latin-ext (ğ ş İ)
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const LATIN_EXT = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";

export type FontDosyasi = { aile: string; agirlik: "400" | "700"; dosya: string; aralik: string };

const ikili = (aile: string, agirlik: "400" | "700", ad: string): FontDosyasi[] => [
  { aile, agirlik, dosya: `fonts/${ad}.woff2`, aralik: LATIN },
  { aile, agirlik, dosya: `fonts/${ad}-latin-ext.woff2`, aralik: LATIN_EXT },
];

export const FONT_DOSYALARI: FontDosyasi[] = [
  ...ikili(BASLIK_FONT, "700", "ZillaSlab-Bold"),
  ...ikili(DAKTILO_FONT, "400", "CourierPrime-Regular"),
  ...ikili(DAKTILO_FONT, "700", "CourierPrime-Bold"),
  ...ikili(EL_YAZISI_FONT, "400", "Caveat-Regular"),
  ...ikili(EL_YAZISI_FONT, "700", "Caveat-Bold"),
];

let yuklendi = false;
export function fontlariYukle() {
  if (yuklendi) return;
  yuklendi = true;
  for (const d of FONT_DOSYALARI) loadFont({ family: d.aile, url: staticFile(d.dosya), weight: d.agirlik, unicodeRange: d.aralik });
}
