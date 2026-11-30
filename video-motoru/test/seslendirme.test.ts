import { describe, it, expect } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { parcalar, referansYolu } from "../src/seslendirme";
import type { Bolum } from "../src/sema";

const sahne = (id: string, chapter: number, anlatim: string, vurgu?: string) => ({ id, chapter, anlatim, ...(vurgu ? { vurgu } : {}) });
const bolum = (s: ReturnType<typeof sahne>[]) => ({ sahneler: s }) as unknown as Bolum;

describe("parcalar", () => {
  it("sahneleri sınıra kadar birleştirir, chapter'ı aşmaz, chapter sonlarını işaretler", () => {
    const p = parcalar(
      bolum([sahne("S001", 1, "a".repeat(6)), sahne("S002", 1, "b".repeat(3)), sahne("S003", 1, "c".repeat(5)), sahne("S004", 2, "d")]),
      10,
    );
    expect(p).toEqual([
      { no: "01", metin: "aaaaaa bbb", chapter: 1, chapter_sonu: false },
      { no: "02", metin: "ccccc", chapter: 1, chapter_sonu: true },
      { no: "03", metin: "d", chapter: 2, chapter_sonu: true },
    ]);
  });

  it("vurgu bölümü kendi parçası olur, önü ve arkası komşu metinle birleşir", () => {
    const p = parcalar(
      bolum([sahne("S001", 1, "Uzaktan, sokak sokak. Boozaaa!", "Boozaaa!"), sahne("S002", 1, "Bu kış sensin."), sahne("S003", 2, "Boozaaa! Bu sefer olmuyor.", "Boozaaa!")]),
      300,
    );
    expect(p.map((x) => [x.metin, x.vurgu ?? false, x.chapter_sonu])).toEqual([
      ["Uzaktan, sokak sokak.", false, false],
      ["Boozaaa!", true, false],
      ["Bu kış sensin.", false, true],
      ["Boozaaa!", true, false],
      ["Bu sefer olmuyor.", false, true],
    ]);
  });

  it("sınırı tek başına aşan sahnede hata verir", () => {
    expect(() => parcalar(bolum([sahne("S009", 1, "x".repeat(11))]), 10)).toThrow("S009");
  });
});

describe("referansYolu", () => {
  it("bölümün referansı kanalınkinden önce gelir", () => {
    const kok = mkdtempSync(`${tmpdir()}/ref-`);
    mkdirSync(`${kok}/b/ses`, { recursive: true });
    mkdirSync(`${kok}/kanal`);
    expect(referansYolu(`${kok}/b`, kok)).toBeUndefined();
    writeFileSync(`${kok}/kanal/ses-referans.mp3`, "");
    expect(referansYolu(`${kok}/b`, kok)).toBe(`${kok}/kanal/ses-referans.mp3`);
    writeFileSync(`${kok}/b/ses/referans.wav`, "");
    expect(referansYolu(`${kok}/b`, kok)).toBe(`${kok}/b/ses/referans.wav`);
  });
});
