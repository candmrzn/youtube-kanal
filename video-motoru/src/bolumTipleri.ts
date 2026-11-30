import type { Dil, Sahne } from "./sema";
import type { VarlikTuru } from "./varliklar";

export const FPS = 30;
export const MUZIK_SEVIYESI = 0.1; // ≈ −20 dB
export const EFEKT_SEVIYESI = 0.2; // anlatımın belirgin altında (0.35 fazla geldi)
export const EFEKT_SOLMA_KARE = 9;
export const GECIS_KARE = 10; // farklı görseller arasında çapraz geçiş

export type EfektOlayi = { src: string; ilk: number; sure: number; seviye: number; dongu: boolean };

export type BolumSahnesi = { sahne: Sahne; ilk: number; sure: number; tur: VarlikTuru; src?: string; derinlikSrc?: string; klipSureKare?: number; grupOfset?: number; grupSure?: number; gecisli?: boolean };
export type BolumProps = { fps: number; toplamKare: number; sahneler: BolumSahnesi[]; chapterBaslari: number[]; ses?: string; muzik?: string; dil?: Dil; efektler?: EfektOlayi[] };
