import { describe, it, expect } from "vitest";
import { fileURLToPath } from "node:url";
import { bolumOku } from "../src/bolumOku";
import { promptPaketi } from "../src/promptlar";

const ORNEK = fileURLToPath(new URL("./ornek-bolum", import.meta.url));
const STIL = "Style: TEST STYLE BLOCK.";

describe("promptPaketi", () => {
  const paket = promptPaketi(bolumOku(ORNEK), STIL);

  it("yeniden kullanılan görsel bir kez listelenir", () => {
    expect(paket.match(/^### S001\b/gm)).toHaveLength(1);
    expect(paket).not.toMatch(/^### S003\b/m);
  });

  it("kart sahnesi görsel olarak listelenmez", () => {
    expect(paket).not.toMatch(/^### S004\b/m);
  });

  it("her görsel ve referans bloğu stil bloğunu içerir", () => {
    const bloklar = paket.split("## Klipler")[0].match(/```\n[\s\S]*?\n```/g)!;
    expect(bloklar.length).toBe(1 + 3); // R01 + S001, S002, S005
    bloklar.forEach((b) => expect(b).toContain(STIL));
  });

  it("referansları sahne başlığının altında listeler", () => {
    expect(paket).toMatch(/### S001\nReferans olarak ekle: R01/);
  });

  it("klipler bölümünde klip prompt'u stil bloğu olmadan yer alır", () => {
    const klipler = paket.split("## Klipler")[1];
    expect(klipler).toMatch(/### S002/);
    expect(klipler).toContain("Hand sets bottle down.");
    expect(klipler).not.toContain(STIL);
  });

  it("klip sayısı 8–12 dışında ise uyarı verir", () => {
    expect(paket).toMatch(/UYARI: klip sayısı 1/);
  });

  it("sayıları özetler", () => {
    expect(paket).toContain("3 benzersiz görsel, 1 klip, 1 referans");
  });
});

describe("promptPaketi kapaklar", () => {
  it("kapak görsellerini kendi bölümünde, stil bloğuyla listeler", () => {
    const b = bolumOku(ORNEK);
    b.kapaklar = [{ metin: "THE ROUND IS YOURS", vurgu: "YOURS", gorsel: "K01", prompt: "Close-up of the hero, proud." }];
    const p = promptPaketi(b, STIL);
    const kapak = p.split("## Kapaklar")[1];
    expect(kapak).toMatch(/### K01/);
    expect(kapak).toContain("Close-up of the hero, proud.");
    expect(kapak).toContain(STIL);
  });
});
