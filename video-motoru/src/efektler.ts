import type { SahneSesi } from "./sema";
import { interpolate } from "remotion";
import { EFEKT_SEVIYESI, EFEKT_SOLMA_KARE, type EfektOlayi } from "./bolumTipleri";

/** Efektin f. karedeki ses düzeyi: girişte yükselir, çıkışta alçalır; çok kısa efektte solma yok. */
export function efektSeviyesi(f: number, sure: number, seviye: number): number {
  const k = Math.min(EFEKT_SOLMA_KARE, Math.floor((sure - 1) / 2));
  if (k < 1) return seviye;
  return seviye * interpolate(f, [0, k, sure - k, sure], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
}

export type EfektDosyasi = { src: string; saniye?: number };
type EfektliSahne = { id: string; ilk: number; sure: number; sesler?: SahneSesi[] };

/** Sahnelerdeki ses efektlerini kare zamanlı olaylara çevirir. Dosyası olmayan adlar `eksik`te döner. */
export function efektOlaylari(sahneler: EfektliSahne[], fps: number, toplamKare: number, dosyalar: Map<string, EfektDosyasi>): { olaylar: EfektOlayi[]; eksik: string[] } {
  const olaylar: EfektOlayi[] = [];
  const eksik = new Set<string>();
  for (const s of sahneler) {
    for (const ses of s.sesler ?? []) {
      const d = dosyalar.get(ses.ad);
      if (!d) {
        eksik.add(ses.ad);
        continue;
      }
      const gecikme = Math.round((ses.gecikme ?? 0) * fps);
      const ilk = s.ilk + gecikme;
      if (ilk >= toplamKare) continue;
      const dosyaKare = d.saniye ? Math.round(d.saniye * fps) : undefined;
      const istenen = ses.sure ? Math.round(ses.sure * fps) : dosyaKare ?? Math.max(1, s.sure - gecikme);
      const sure = Math.max(1, Math.min(istenen, toplamKare - ilk));
      olaylar.push({ src: d.src, ilk, sure, seviye: ses.seviye ?? EFEKT_SEVIYESI, dongu: dosyaKare !== undefined && sure > dosyaKare });
    }
  }
  return { olaylar, eksik: [...eksik] };
}
