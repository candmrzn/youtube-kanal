import { existsSync } from "node:fs";
import type { Bolum } from "./sema";

export type VarlikTuru = "gorsel" | "klip" | "kart" | "eksik";
export type Varlik = { sahneId: string; tur: VarlikTuru; yol?: string };

const GORSEL_UZANTILARI = ["png", "jpg", "jpeg", "webp"];

function ilkVar(yollar: string[]): string | undefined {
  return yollar.find((y) => existsSync(y));
}

export function varlikCoz(bolum: Bolum, klasor: string): Varlik[] {
  return bolum.sahneler.map((s) => {
    if (s.kart) return { sahneId: s.id, tur: "kart" };
    if (s.klip_prompt) {
      const klip = ilkVar([`${klasor}/klipler/${s.id}.mp4`]);
      if (klip) return { sahneId: s.id, tur: "klip", yol: klip };
    }
    const g = s.gorsel ?? s.id;
    const yol = ilkVar([
      ...GORSEL_UZANTILARI.map((u) => `${klasor}/gorseller/_2x/${g}.${u}`),
      ...GORSEL_UZANTILARI.map((u) => `${klasor}/gorseller/${g}.${u}`),
    ]);
    return yol ? { sahneId: s.id, tur: "gorsel", yol } : { sahneId: s.id, tur: "eksik" };
  });
}

export function eksikler(bolum: Bolum, klasor: string): string[] {
  return varlikCoz(bolum, klasor).filter((v) => v.tur === "eksik").map((v) => v.sahneId);
}
