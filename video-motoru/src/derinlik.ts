import { Easing } from "remotion";
import type { Hareket } from "./sema";

/** Derinlikli parallax ayarları. Birimler görüntü UV'si (0–1). */
export const PARALLAX_KAYMA = 0.012; // pan sırasında yakın/uzak katman arasındaki en büyük kayma
export const PARALLAX_SALINIM = 0.005; // sabit sahnede yavaş yan salınım
export const PARALLAX_DOLLY = 0.07; // zoom sırasında yakın nesnelerin fazladan büyümesi
export const DERINLIK_ODAK = 0.5; // bu derinlikteki düzlem yerinde kalır (0 uzak, 1 yakın)

const yumusat = Easing.inOut(Easing.sin);
const sinirla = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** ox, oy: odak düzlemine göre yakın nesnelerin kayması; dolly: yakın nesnelerin merkezden uzaklaşma oranı. */
export type Parallax = { ox: number; oy: number; dolly: number };

/**
 * Kamera hareketine göre parallax. Kamera sağa giderse yakın nesneler sola, uzak nesneler sağa kayar;
 * kamera ileri giderse (zoom-in) yakın nesneler uzaklarına göre daha hızlı büyür.
 */
export function parallax(hareket: Hareket, ilerleme: number): Parallax {
  const e = yumusat(sinirla(ilerleme, 0, 1));
  const ileri = PARALLAX_KAYMA * (0.5 - e); // +yarım → −yarım
  switch (hareket) {
    case "pan-sag":
      return { ox: ileri, oy: 0, dolly: 0 };
    case "pan-sol":
      return { ox: -ileri, oy: 0, dolly: 0 };
    case "pan-asagi":
      return { ox: 0, oy: ileri, dolly: 0 };
    case "pan-yukari":
      return { ox: 0, oy: -ileri, dolly: 0 };
    case "zoom-in":
      return { ox: 0, oy: 0, dolly: PARALLAX_DOLLY * e };
    case "zoom-out":
      return { ox: 0, oy: 0, dolly: PARALLAX_DOLLY * (1 - e) };
    case "sabit":
      return { ox: PARALLAX_SALINIM * (0.5 - e) * 2, oy: 0, dolly: 0 };
  }
}

/**
 * object-fit: cover eşlemesi: çerçeve koordinatından (0–1) görüntü UV'sine geçişte her eksendeki ölçek.
 * Görüntü çerçeveden genişse yatayda kırpılır, darsa dikeyde.
 */
export function kaplama(gorselEn: number, gorselBoy: number, cerceveEn: number, cerceveBoy: number): { sx: number; sy: number } {
  const g = gorselEn / gorselBoy;
  const c = cerceveEn / cerceveBoy;
  return g > c ? { sx: c / g, sy: 1 } : { sx: 1, sy: g / c };
}
