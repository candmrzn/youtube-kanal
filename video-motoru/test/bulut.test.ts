import { describe, it, expect } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { medyaDosyalari, MEDYA_ETIKETI } from "../src/bulut";

const kur = () => {
  const k = mkdtempSync(`${tmpdir()}/bulut-`);
  for (const d of ["gorseller/derinlik", "klipler", "ses/efekt", "cikti"]) mkdirSync(`${k}/${d}`, { recursive: true });
  for (const f of ["gorseller/S001.jpg", "gorseller/derinlik/S001.png", "klipler/S002.mp4", "ses/01.mp3", "ses/efekt/ruzgar.mp3", "ses/_birlesik.wav", "ses/.DS_Store", "cikti/video.mp4", "sahneler.json"])
    writeFileSync(`${k}/${f}`, "x");
  return k;
};

describe("medyaDosyalari", () => {
  it("görsel, klip ve sesleri (efektler dahil) bölüme göre yollarıyla verir", () => {
    expect(medyaDosyalari(kur()).sort()).toEqual(["gorseller/S001.jpg", "gorseller/derinlik/S001.png", "klipler/S002.mp4", "ses/01.mp3", "ses/efekt/ruzgar.mp3"]);
  });
  it("yeniden üretilen birleşik ses, çıktılar ve gizli dosyalar girmez", () => {
    const l = medyaDosyalari(kur());
    expect(l).not.toContain("ses/_birlesik.wav");
    expect(l.some((f) => f.startsWith("cikti/"))).toBe(false);
    expect(l.some((f) => f.includes(".DS_Store"))).toBe(false);
  });
  it("release etiketi bölüm adından", () => {
    expect(MEDYA_ETIKETI("02-istanbul-bozaci-1960lar")).toBe("medya-02-istanbul-bozaci-1960lar");
  });
});
