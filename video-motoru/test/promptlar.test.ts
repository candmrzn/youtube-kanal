import { describe, it, expect } from "vitest";
import { fileURLToPath } from "node:url";
import { bolumOku } from "../src/bolumOku";
import { klipHedefi, promptPaketi } from "../src/promptlar";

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

describe("promptPaketi renk kuralı (kahramana göre iki varyant)", () => {
  const STIL_YER = "Style: gouache. {RENK_KURALI} No text.";
  const bolum = () => {
    const b = bolumOku(ORNEK);
    b.kahraman = { tanim: "the young milkman", esya: "knitted scarf", referans: "R01" };
    b.referanslar.push({ id: "R02", ad: "Reg sheet", prompt: "Character sheet of Reg." });
    return b;
  };
  const blok = (p: string, baslik: string) => p.split(`### ${baslik}`)[1].match(/```\n([\s\S]*?)\n```/)![1];

  it("kahraman referansı olan sahnede kırmızı yalnız imza eşyasında", () => {
    const b = blok(promptPaketi(bolum(), STIL_YER), "S001");
    expect(b).toContain("signal red appears ONLY on the young milkman's knitted scarf");
    expect(b).not.toContain("{RENK_KURALI}");
  });

  it("kahramanın olmadığı sahnede hiç kırmızı yok ve kahraman yok denir", () => {
    const b = blok(promptPaketi(bolum(), STIL_YER), "S002");
    expect(b).toContain("there is NO red anywhere in this image");
    expect(b).toContain("The young milkman is NOT in this image.");
  });

  it("prompt metninde kahraman geçiyorsa referans olmasa da kahraman varyantı", () => {
    const x = bolum();
    x.sahneler.find((s) => s.id === "S005")!.prompt = "The young milkman on a dark street.";
    expect(blok(promptPaketi(x, STIL_YER), "S005")).toContain("ONLY on the young milkman's knitted scarf");
  });

  it("yan karakter referansında kırmızı yok, kahraman referansında var", () => {
    const p = promptPaketi(bolum(), STIL_YER);
    expect(blok(p, "R01")).toContain("ONLY on the young milkman's knitted scarf");
    expect(blok(p, "R02")).toContain("there is NO red anywhere in this image");
  });

  it("kapak kahramanla üretildiği için kahraman varyantını alır", () => {
    const x = bolum();
    x.kapaklar = [{ metin: "T", vurgu: "T", gorsel: "K01", prompt: "Close-up, proud." }];
    expect(blok(promptPaketi(x, STIL_YER), "K01")).toContain("ONLY on the young milkman's knitted scarf");
  });

  it("yer tutucu var ama bölümde kahraman tanımı yoksa hata verir", () => {
    expect(() => promptPaketi(bolumOku(ORNEK), STIL_YER)).toThrow(/kahraman/);
  });
});

describe("klipHedefi", () => {
  it("12 chapter için 8–12, 4 chapter için 2–4", () => {
    expect(klipHedefi(12)).toEqual({ alt: 8, ust: 12 });
    expect(klipHedefi(4)).toEqual({ alt: 2, ust: 4 });
  });

  it("4 chapter'lı bölümde 3 klip için uyarı yok", () => {
    const b = bolumOku(ORNEK);
    b.chapters = b.chapters.slice(0, 4);
    b.sahneler.forEach((s) => (s.chapter = Math.min(s.chapter, 4)));
    ["S001", "S005"].forEach((id) => (b.sahneler.find((s) => s.id === id)!.klip_prompt = "Slow drift."));
    expect(promptPaketi(b, STIL)).not.toContain("UYARI: klip");
  });
});

describe("promptPaketi ses efektleri", () => {
  it("efektleri ad, prompt ve dosya yoluyla, stil bloğu olmadan listeler", () => {
    const efekt = promptPaketi(bolumOku(ORNEK), STIL).split("## Ses efektleri")[1];
    expect(efekt).toMatch(/### ruzgar/);
    expect(efekt).toContain("Cold winter wind through a narrow street");
    expect(efekt).toContain("ses/efekt/ruzgar.mp3");
    expect(efekt).not.toContain(STIL);
  });
});
