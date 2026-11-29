import { bolumDili, type Bolum } from "./sema";
import type { Zamanlama } from "./zamanlama";

export const KANAL_ETIKETLERI = ["history", "old jobs", "what if", "daily life history", "animated history", "forgotten jobs"];
const EN_KISA_CHAPTER = 10;

export function zamanBicim(sn: number): string {
  const t = Math.floor(sn);
  const sa = Math.floor(t / 3600), dk = Math.floor((t % 3600) / 60), s = t % 60;
  const ss = String(s).padStart(2, "0");
  return sa > 0 ? `${sa}:${String(dk).padStart(2, "0")}:${ss}` : `${dk}:${ss}`;
}

export function youtubePaketi(bolum: Bolum, z: Zamanlama) {
  const baslangic = new Map(z.sahneler.map((s) => [s.id, s.baslangic]));
  const basl: { no: number; baslik: string; t: number }[] = [];
  for (const c of bolum.chapters) {
    const ilk = bolum.sahneler.find((s) => s.chapter === c.no);
    if (ilk && baslangic.has(ilk.id)) basl.push({ ...c, t: basl.length === 0 ? 0 : baslangic.get(ilk.id)! });
  }
  const uyarilar: string[] = [];
  basl.forEach((c, i) => {
    const son = i + 1 < basl.length ? basl[i + 1].t : z.sure;
    if (son - c.t < EN_KISA_CHAPTER) uyarilar.push(`${c.baslik}: ${(son - c.t).toFixed(1)} sn — YouTube chapter'ı en az 10 sn olmalı`);
  });
  const chapters = basl.map((c) => `${zamanBicim(c.t)} ${c.baslik}`).join("\n") + "\n";
  const a = bolum.aciklama;
  const tr = bolumDili(bolum) === "tr";
  const aciklama = [
    a?.giris ?? "",
    a?.karakterler ?? "",
    (tr ? "Bu bölümde:\n" : "In this episode:\n") + bolum.chapters.map((c) => `• ${c.baslik}`).join("\n"),
    a?.soru ?? "",
    (tr ? "Bölümler:\n" : "Chapters:\n") + chapters,
  ].filter(Boolean).join("\n\n");
  const etiketler = Array.from(new Set([...(bolum.etiketler ?? []), ...KANAL_ETIKETLERI]));
  return { baslik: bolum.baslik, aciklama, etiketler, chapters, uyarilar };
}
