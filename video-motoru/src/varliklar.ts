import { existsSync } from "node:fs";
import type { Bolum } from "./sema";

export type VarlikTuru = "gorsel" | "klip" | "kart" | "eksik";
export type Varlik = { sahneId: string; tur: VarlikTuru; yol?: string; derinlik?: string };

const GORSEL_UZANTILARI = ["png", "jpg", "jpeg", "webp"];

function ilkVar(yollar: string[]): string | undefined {
  return yollar.find((y) => existsSync(y));
}

/** gorseller/ altında kimliğe ait dosya (büyütülmüş _2x sürümü önce). */
export function gorselYolu(klasor: string, kimlik: string): string | undefined {
  return ilkVar([
    ...GORSEL_UZANTILARI.map((u) => `${klasor}/gorseller/_2x/${kimlik}.${u}`),
    ...GORSEL_UZANTILARI.map((u) => `${klasor}/gorseller/${kimlik}.${u}`),
  ]);
}

/** gorseller/derinlik/ altındaki derinlik haritası (video-motoru/derinlik/derinlik.py üretir). */
export function derinlikYolu(klasor: string, kimlik: string): string | undefined {
  return ilkVar([`${klasor}/gorseller/derinlik/${kimlik}.png`]);
}

export function varlikCoz(bolum: Bolum, klasor: string): Varlik[] {
  return bolum.sahneler.map((s) => {
    if (s.kart) return { sahneId: s.id, tur: "kart" };
    if (s.klip_prompt) {
      const klip = ilkVar([`${klasor}/klipler/${s.id}.mp4`]);
      if (klip) return { sahneId: s.id, tur: "klip", yol: klip };
    }
    const kimlik = s.gorsel ?? s.id;
    const yol = gorselYolu(klasor, kimlik);
    if (!yol) return { sahneId: s.id, tur: "eksik" };
    const derinlik = derinlikYolu(klasor, kimlik);
    return derinlik ? { sahneId: s.id, tur: "gorsel", yol, derinlik } : { sahneId: s.id, tur: "gorsel", yol };
  });
}

export function eksikler(bolum: Bolum, klasor: string): string[] {
  return varlikCoz(bolum, klasor).filter((v) => v.tur === "eksik").map((v) => v.sahneId);
}
