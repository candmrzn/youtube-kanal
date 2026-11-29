import { describe, it, expect } from "vitest";
import { youtubePaketi, zamanBicim } from "../src/paket";
import type { Bolum } from "../src/sema";

const bolum: Bolum = {
  bolum: "t", baslik: "What If You Were a Milkman in 1960s London?", damga: "1962 · LONDON",
  chapters: Array.from({ length: 12 }, (_, i) => ({ no: i + 1, baslik: `Chapter ${i + 1}` })),
  referanslar: [],
  sahneler: Array.from({ length: 24 }, (_, i) => ({ id: `S${String(i + 1).padStart(3, "0")}`, chapter: Math.floor(i / 2) + 1, anlatim: "x", prompt: "p" })),
  aciklama: { giris: "March 1962. Hackney.", karakterler: "Reg runs the round.", soru: "Would you have lasted a week?" },
  etiketler: ["milkman", "1960s london"],
};
const zamanlama = { sure: 760, uyarilar: [], sahneler: bolum.sahneler.map((s, i) => ({ id: s.id, baslangic: i * 31.5, bitis: (i + 1) * 31.5 })) };

describe("zamanBicim", () => {
  it("saat altında m:ss, üstünde h:mm:ss", () => {
    expect(zamanBicim(0)).toBe("0:00");
    expect(zamanBicim(63.9)).toBe("1:03");
    expect(zamanBicim(3725)).toBe("1:02:05");
  });
});

describe("youtubePaketi", () => {
  const p = youtubePaketi(bolum, zamanlama);

  it("12 chapter satırı üretir, ilki 0:00", () => {
    const satirlar = p.chapters.trim().split("\n");
    expect(satirlar).toHaveLength(12);
    expect(satirlar[0]).toBe("0:00 Chapter 1");
    expect(satirlar[1]).toBe("1:03 Chapter 2");
  });

  it("açıklama giriş, karakterler, bölüm listesi, soru ve chapters içerir", () => {
    for (const parca of ["March 1962. Hackney.", "Reg runs the round.", "In this episode:", "Would you have lasted a week?", "0:00 Chapter 1"]) expect(p.aciklama).toContain(parca);
  });

  it("başlığı ve etiketleri taşır, kanal etiketlerini ekler", () => {
    expect(p.baslik).toBe(bolum.baslik);
    expect(p.etiketler).toContain("milkman");
    expect(p.etiketler).toContain("history");
  });

  it("10 saniyeden kısa chapter için uyarı verir", () => {
    // chapter 2: S003 (63 sn) + S004; chapter 3 S005 ile 68 sn'de başlıyor → chapter 2 yalnız 5 sn
    const z2 = { ...zamanlama, sahneler: zamanlama.sahneler.map((s, i) => (i === 3 ? { ...s, baslangic: 65, bitis: 68 } : i === 4 ? { ...s, baslangic: 68 } : s)) };
    const u = youtubePaketi(bolum, z2).uyarilar;
    expect(u).toHaveLength(1);
    expect(u[0]).toContain("Chapter 2");
    expect(youtubePaketi(bolum, zamanlama).uyarilar).toEqual([]);
  });
});

describe("youtubePaketi Türkçe", () => {
  it("dil tr iken etiketler Türkçe", () => {
    const p = youtubePaketi({ ...bolum, dil: "tr" }, zamanlama);
    expect(p.aciklama).toContain("Bu bölümde:");
    expect(p.aciklama).toContain("Bölümler:");
    expect(p.aciklama).not.toContain("In this episode:");
    expect(p.aciklama).not.toContain("Chapters:");
  });

  it("dil yokken İngilizce çıktı aynen", () => {
    const p = youtubePaketi(bolum, zamanlama);
    expect(p.aciklama).toContain("In this episode:");
    expect(p.aciklama).toContain("Chapters:");
  });
});
