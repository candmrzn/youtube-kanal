import type { Zamanlama } from "./zamanlama";

export type SahneKaresi = { id: string; ilk: number; sure: number };

export function sahneKareleri(z: Zamanlama, fps: number): SahneKaresi[] {
  const toplam = Math.round(z.sure * fps);
  const ilkler: number[] = [];
  z.sahneler.forEach((s, i) => {
    const ham = i === 0 ? 0 : Math.round(s.baslangic * fps);
    ilkler.push(i === 0 ? 0 : Math.max(ham, ilkler[i - 1] + 1));
  });
  return z.sahneler.map((s, i) => ({
    id: s.id,
    ilk: ilkler[i],
    sure: Math.max(1, (i + 1 < ilkler.length ? ilkler[i + 1] : toplam) - ilkler[i]),
  }));
}
