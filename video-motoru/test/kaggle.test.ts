import { describe, it, expect } from "vitest";
import { fileURLToPath } from "node:url";
import { copyFileSync, rmSync } from "node:fs";
import { klipIsleri, klipPromptu, KLIP_STILI } from "../src/kaggle";
import type { Bolum } from "../src/sema";

const ORNEK = fileURLToPath(new URL("./ornek-bolum", import.meta.url));

const bolum = {
  bolum: "ornek",
  sahneler: [
    { id: "S001", chapter: 1, anlatim: "a", prompt: "A street at night. Main subject centered in the frame.", klip_prompt: "The lamp flickers. Keep the exact illustration style." },
    { id: "S002", chapter: 1, anlatim: "b", gorsel: "S001", klip_prompt: "A door opens." },
    { id: "S003", chapter: 1, anlatim: "c", prompt: "x" },
    { id: "S004", chapter: 1, anlatim: "d", prompt: "y", klip_prompt: "Nothing here." },
  ],
} as unknown as Bolum;

describe("klipPromptu", () => {
  it("hareket önce, sahne tarifi sonra, stil en sonda; Flow'a özgü cümleler çıkar", () => {
    const p = klipPromptu("The lamp flickers. Keep the exact illustration style.", "A street at night. Main subject centered in the frame.");
    expect(p).toBe(`The lamp flickers. A street at night. ${KLIP_STILI}`);
  });

  it("sahne promptu yoksa yalnız hareket + stil", () => {
    expect(klipPromptu("A door opens.")).toBe(`A door opens. ${KLIP_STILI}`);
  });
});

describe("klipIsleri", () => {
  it("klip_prompt'lu sahneleri alır, yeniden kullanılan görselin tarifini kaynaktan çeker, görseli olmayanı uyarır", () => {
    const { isler, uyarilar } = klipIsleri(bolum, ORNEK);
    expect(isler.map((i) => i.id)).toEqual(["S001", "S002"]);
    expect(isler[1]).toMatchObject({ gorsel: "gorseller/S002.png", kaynak: `${ORNEK}/gorseller/S001.png` });
    expect(isler[1].prompt).toBe(`A door opens. A street at night. ${KLIP_STILI}`);
    expect(uyarilar).toEqual(["S004: görsel yok (S004) — atlandı"]);
  });

  it("klibi olan sahne atlanır, --hepsi ile alınır", () => {
    copyFileSync(`${ORNEK}/gorseller/S001.png`, `${ORNEK}/klipler/S001.mp4`);
    try {
      expect(klipIsleri(bolum, ORNEK).isler.map((i) => i.id)).toEqual(["S002"]);
      expect(klipIsleri(bolum, ORNEK, true).isler.map((i) => i.id)).toEqual(["S001", "S002"]);
    } finally {
      rmSync(`${ORNEK}/klipler/S001.mp4`);
    }
  });
});
