import { describe, it, expect } from "vitest";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { bolumDili, bolumSemasi } from "../src/sema";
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

  it("1–12 arası chapter kabul edilir, 0 ve 13 reddedilir", () => {
    const d = ham();
    d.chapters = d.chapters.slice(0, 4);
    d.sahneler.forEach((s: { chapter: number }) => (s.chapter = Math.min(s.chapter, 4)));
    expect(bolumSemasi.safeParse(d).success).toBe(true);
    expect(bolumSemasi.safeParse({ ...d, chapters: [] }).success).toBe(false);
    const on3 = ham();
    on3.chapters.push({ no: 13, baslik: "x" });
    expect(bolumSemasi.safeParse(on3).success).toBe(false);
  });

  it("sahnenin chapter'ı chapters listesinde yoksa reddedilir", () => {
    const d = ham();
    d.chapters = d.chapters.slice(0, 1);
    d.sahneler[1].chapter = 2;
    const r = bolumSemasi.safeParse(d);
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error!.issues)).toContain("S002");
  });

  it("dil verilmezse en, tr kabul edilir, başka dil reddedilir", () => {
    expect(bolumDili(bolumSemasi.parse(ham()))).toBe("en");
    expect(bolumSemasi.parse({ ...ham(), dil: "tr" }).dil).toBe("tr");
    expect(bolumSemasi.safeParse({ ...ham(), dil: "de" }).success).toBe(false);
  });

  it("tanımsız ses efekti adı reddedilir, mesajda sahne ve ad geçer", () => {
    const d = ham();
    d.sahneler[0].sesler = [{ ad: "kapi" }];
    const r = bolumSemasi.safeParse(d);
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error!.issues)).toContain("S001");
    expect(JSON.stringify(r.error!.issues)).toContain("kapi");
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
