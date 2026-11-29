import type { Dil, Sahne } from "./sema";
import type { VarlikTuru } from "./varliklar";

export const FPS = 30;
export const MUZIK_SEVIYESI = 0.1; // ≈ −20 dB

export type BolumSahnesi = { sahne: Sahne; ilk: number; sure: number; tur: VarlikTuru; src?: string; derinlikSrc?: string; klipSureKare?: number };
export type BolumProps = { fps: number; toplamKare: number; sahneler: BolumSahnesi[]; chapterBaslari: number[]; ses?: string; muzik?: string; dil?: Dil };
