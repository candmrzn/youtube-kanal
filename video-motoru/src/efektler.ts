import type { SahneSesi } from "./sema";
import { EFEKT_SEVIYESI, type EfektOlayi } from "./bolumTipleri";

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
