import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { fileURLToPath } from "node:url";
import { copyFileSync, rmSync, existsSync, mkdirSync } from "node:fs";
import { bolumOku } from "../src/bolumOku";
import { varlikCoz, eksikler } from "../src/varliklar";

const ORNEK = fileURLToPath(new URL("./ornek-bolum", import.meta.url));
const KLIP = `${ORNEK}/klipler/S002.mp4`;

describe("varlikCoz", () => {
  const bolum = bolumOku(ORNEK);

  it("klip dosyası yoksa klip_prompt'lu sahne görsele düşer", () => {
    if (existsSync(KLIP)) rmSync(KLIP);
    const v = varlikCoz(bolum, ORNEK).find((x) => x.sahneId === "S002")!;
    expect(v.tur).toBe("gorsel");
    expect(v.yol).toBe(`${ORNEK}/gorseller/S002.png`);
  });

  it("yeniden kullanılan görsel kaynak sahnenin dosyasını alır", () => {
    const v = varlikCoz(bolum, ORNEK).find((x) => x.sahneId === "S003")!;
    expect(v).toMatchObject({ tur: "gorsel", yol: `${ORNEK}/gorseller/S001.png` });
  });

  it("kart sahnesi kart olarak çözülür", () => {
    expect(varlikCoz(bolum, ORNEK).find((x) => x.sahneId === "S004")!.tur).toBe("kart");
  });

  it("dosyası olmayan sahne eksik olarak işaretlenir ve listelenir", () => {
    expect(varlikCoz(bolum, ORNEK).find((x) => x.sahneId === "S005")!.tur).toBe("eksik");
    expect(eksikler(bolum, ORNEK)).toEqual(["S005"]);
  });

  describe("klip varken", () => {
    beforeAll(() => copyFileSync(`${ORNEK}/gorseller/S002.png`, KLIP));
    afterAll(() => rmSync(KLIP));
    it("klip öncelik alır", () => {
      const v = varlikCoz(bolum, ORNEK).find((x) => x.sahneId === "S002")!;
      expect(v).toMatchObject({ tur: "klip", yol: KLIP });
    });
  });

  it(".jpg uzantısı da kabul edilir", () => {
    copyFileSync(`${ORNEK}/gorseller/S002.png`, `${ORNEK}/gorseller/S005.jpg`);
    try {
      expect(varlikCoz(bolum, ORNEK).find((x) => x.sahneId === "S005")!).toMatchObject({ tur: "gorsel", yol: `${ORNEK}/gorseller/S005.jpg` });
    } finally {
      rmSync(`${ORNEK}/gorseller/S005.jpg`);
    }
  });

  it("derinlik haritası varsa görsel sahneye eklenir; yeniden kullanılan görsel de alır", () => {
    mkdirSync(`${ORNEK}/gorseller/derinlik`, { recursive: true });
    copyFileSync(`${ORNEK}/gorseller/S001.png`, `${ORNEK}/gorseller/derinlik/S001.png`);
    try {
      const v = varlikCoz(bolum, ORNEK);
      expect(v.find((x) => x.sahneId === "S001")!.derinlik).toBe(`${ORNEK}/gorseller/derinlik/S001.png`);
      expect(v.find((x) => x.sahneId === "S003")!.derinlik).toBe(`${ORNEK}/gorseller/derinlik/S001.png`);
      expect(v.find((x) => x.sahneId === "S002")!.derinlik).toBeUndefined();
    } finally {
      rmSync(`${ORNEK}/gorseller/derinlik`, { recursive: true });
    }
  });
});
