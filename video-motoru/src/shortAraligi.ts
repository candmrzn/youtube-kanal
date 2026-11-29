import type { Zamanlama } from "./zamanlama";

export const SHORT_EN_AZ = 30;
export const SHORT_EN_COK = 55;

export type ShortTanimi = { ad: string; etiket: string; ilk: string; son: string };

export function shortAraligi(z: Zamanlama, short: ShortTanimi, fps: number) {
  const i = z.sahneler.findIndex((s) => s.id === short.ilk);
  const j = z.sahneler.findIndex((s) => s.id === short.son);
  if (i < 0) throw new Error(`${short.ad}: sahne bulunamadı: ${short.ilk}`);
  if (j < 0) throw new Error(`${short.ad}: sahne bulunamadı: ${short.son}`);
  if (j < i) throw new Error(`${short.ad}: son sahne (${short.son}) ilk sahneden (${short.ilk}) önce`);
  const bas = z.sahneler[i].baslangic, bit = z.sahneler[j].bitis;
  const sure = bit - bas;
  if (sure < SHORT_EN_AZ || sure > SHORT_EN_COK)
    throw new Error(`${short.ad}: süre ${Math.round(sure)} sn — ${SHORT_EN_AZ}–${SHORT_EN_COK} sn olmalı`);
  return {
    ilkKare: Math.round(bas * fps),
    sureKare: Math.round(bit * fps) - Math.round(bas * fps),
    sahneIdleri: z.sahneler.slice(i, j + 1).map((s) => s.id),
  };
}
