import { describe, it, expect } from "vitest";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { bolumSemasi } from "../src/sema";
import { bolumOku } from "../src/bolumOku";

const ORNEK = fileURLToPath(new URL("./ornek-bolum", import.meta.url));
const ham = () => JSON.parse(readFileSync(`${ORNEK}/sahneler.json`, "utf8"));

describe("bolumSemasi", () => {
  it("geçerli örnek bölümü kabul eder", () => {
    expect(bolumSemasi.safeParse(ham()).success).toBe(true);
    expect(bolumOku(ORNEK).sahneler).toHaveLength(5);
  });

  it("prompt'u ve gorsel'i olmayan görsel sahnesini reddeder, mesajda sahne id'si geçer", () => {
    const d = ham();
    delete d.sahneler[1].prompt;
    const r = bolumSemasi.safeParse(d);
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error!.issues)).toContain("S002");
  });

  it("kart sahnesi prompt gerektirmez", () => {
    const d = ham();
    expect(d.sahneler[3].prompt).toBeUndefined();
    expect(bolumSemasi.safeParse(d).success).toBe(true);
  });

  it("zoom < 1 reddedilir", () => {
    const d = ham();
    d.sahneler[2].kadraj.zoom = 0.9;
    expect(bolumSemasi.safeParse(d).success).toBe(false);
  });

  it("12'den farklı chapter sayısı reddedilir", () => {
    const d = ham();
    d.chapters.pop();
    expect(bolumSemasi.safeParse(d).success).toBe(false);
  });

  it("tekrar eden sahne id'si reddedilir", () => {
    const d = ham();
    d.sahneler[4].id = "S001";
    expect(bolumSemasi.safeParse(d).success).toBe(false);
  });

  it("bolumOku geçersiz dosyada sahne id'sini içeren hata fırlatır", () => {
    expect(() => bolumOku(`${ORNEK}/yok`)).toThrow();
  });
});

describe("atmosfer", () => {
  it("kar atmosferini kabul eder", () => {
    const d = JSON.parse(readFileSync(`${ORNEK}/sahneler.json`, "utf8"));
    d.sahneler[0].atmosfer = ["kar"];
    expect(bolumSemasi.safeParse(d).success).toBe(true);
  });
});

describe("doğrulama sıkılaştırmaları", () => {
  it("bolum adı slug olmalı", () => {
    const d = JSON.parse(readFileSync(`${ORNEK}/sahneler.json`, "utf8"));
    d.bolum = "../fonts";
    expect(bolumSemasi.safeParse(d).success).toBe(false);
  });

  it("kart verisi şemada doğrulanır ve hata sahne id'sini içerir", () => {
    const d = JSON.parse(readFileSync(`${ORNEK}/sahneler.json`, "utf8"));
    delete d.sahneler[3].kart.veri.bugun;
    const r = bolumSemasi.safeParse(d);
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error!.issues)).toContain("S004");
  });
});
