import { Easing } from "remotion";
import type { Hareket, Kadraj } from "./sema";

export const HAREKET_ORANI = 0.05; // zoom-in/out ve pan ölçeği
export const PAN_MESAFESI = 0.04; // görüntü genişliği/yüksekliği oranı
export const DUSUK_COZUNURLUK_SINIRI = 2560;
export const DUSUK_COZUNURLUK_ZOOM = 1.25;
export const CIKTI_GENISLIK = 1920;

const yumusat = Easing.inOut(Easing.sin);
const sinirla = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export type Donusum = { olcek: number; x: number; y: number };

/** x,y: görüntüde kadraj merkezine gelecek nokta (0–1); olcek: görüntünün çerçeveye göre büyütmesi. */
export function donusum(hareket: Hareket, ilerleme: number, kadraj: Kadraj): Donusum {
  const e = yumusat(sinirla(ilerleme, 0, 1));
  const kz = kadraj.zoom;
  let olcek = kz;
  let x = kadraj.x;
  let y = kadraj.y;
  const yarim = PAN_MESAFESI / 2;
  switch (hareket) {
    case "zoom-in":
      olcek = kz * (1 + HAREKET_ORANI * e);
      break;
    case "zoom-out":
      olcek = kz * (1 + HAREKET_ORANI * (1 - e));
      break;
    case "pan-sag":
      olcek = kz * (1 + HAREKET_ORANI);
      x = kadraj.x - yarim + PAN_MESAFESI * e;
      break;
    case "pan-sol":
      olcek = kz * (1 + HAREKET_ORANI);
      x = kadraj.x + yarim - PAN_MESAFESI * e;
      break;
    case "pan-asagi":
      olcek = kz * (1 + HAREKET_ORANI);
      y = kadraj.y - yarim + PAN_MESAFESI * e;
      break;
    case "pan-yukari":
      olcek = kz * (1 + HAREKET_ORANI);
      y = kadraj.y + yarim - PAN_MESAFESI * e;
      break;
    case "sabit":
      break;
  }
  const gorunurYarim = 0.5 / olcek;
  return {
    olcek,
    x: sinirla(x, gorunurYarim, 1 - gorunurYarim),
    y: sinirla(y, gorunurYarim, 1 - gorunurYarim),
  };
}

export function guvenliKadraj(kadraj: Kadraj, gorselGenislik: number): { kadraj: Kadraj; uyari?: string } {
  const azami = gorselGenislik < DUSUK_COZUNURLUK_SINIRI ? DUSUK_COZUNURLUK_ZOOM : gorselGenislik / CIKTI_GENISLIK;
  if (kadraj.zoom <= azami) return { kadraj };
  return {
    kadraj: { ...kadraj, zoom: azami },
    uyari: `kadraj zoom ${kadraj.zoom} → ${azami.toFixed(2)} (görsel genişliği ${gorselGenislik}px)`,
  };
}
