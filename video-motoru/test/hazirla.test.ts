import { describe, it, expect } from "vitest";
import { fileURLToPath } from "node:url";
import { existsSync, lstatSync, mkdtempSync, mkdirSync, symlinkSync, writeFileSync, copyFileSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import { hazirla, baglantiKur } from "../src/hazirla";

const ORNEK = fileURLToPath(new URL("./ornek-bolum", import.meta.url));
const PUBLIC = mkdtempSync(`${tmpdir()}/motor-public-`);
// eski bölümden kalmış kırık bağlantı (Remotion bundle'ı bunda çöker)
mkdirSync(`${PUBLIC}/bolum`, { recursive: true });
symlinkSync(`${PUBLIC}/yok-boyle-bir-yer`, `${PUBLIC}/bolum/eski`, "dir");

describe("hazirla", async () => {
  const { props, rapor } = await hazirla(ORNEK, PUBLIC);

  it("toplam kare ses süresine eşittir", () => {
    expect(props.fps).toBe(30);
    expect(props.toplamKare).toBe(300);
  });

  it("düşük çözünürlüklü görselde kırpmayı 1.25'e indirir ve raporlar", () => {
    const s3 = props.sahneler.find((s) => s.sahne.id === "S003")!;
    expect(s3.sahne.kadraj!.zoom).toBe(1.25);
    expect(rapor.join("\n")).toMatch(/S003.*1\.25/);
  });

  it("eksik görseli yer tutucuya çevirir ve raporlar", () => {
    expect(props.sahneler.find((s) => s.sahne.id === "S005")!.tur).toBe("eksik");
    expect(rapor.join("\n")).toMatch(/Eksik.*S005/);
  });

  it("zamanlama uyarılarını rapora taşır", () => {
    expect(rapor.join("\n")).toContain("S004: anlatımla eşleşme bulunamadı");
  });

  it("varlık adreslerini public altındaki bölüm bağlantısına göre verir", () => {
    expect(props.sahneler[0].src).toBe("bolum/ornek/gorseller/S001.png");
    expect(props.ses).toBe("bolum/ornek/ses/_birlesik.wav");
    expect(lstatSync(`${PUBLIC}/bolum/ornek`).isSymbolicLink()).toBe(true);
    expect(existsSync(`${PUBLIC}/bolum/ornek/gorseller/S001.png`)).toBe(true);
  });

  it("chapter başlangıç karelerini verir (ilk hariç)", () => {
    expect(props.chapterBaslari).toEqual([120, 240]);
  });

  it("dosyası olmayan ses efektini raporlar", () => {
    expect(rapor.join("\n")).toContain("Eksik ses efektleri (1): ruzgar");
    expect(props.efektler ?? []).toEqual([]);
  });

  it("public/bolum altındaki diğer bölüm bağlantılarını temizler", () => {
    expect(() => lstatSync(`${PUBLIC}/bolum/eski`)).toThrow();
  });
});

describe("baglantiKur", () => {
  it("hedefte gerçek bir klasör varsa silmez, hata verir", () => {
    const kok = mkdtempSync(`${tmpdir()}/bag-`);
    mkdirSync(`${kok}/gercek`);
    writeFileSync(`${kok}/gercek/onemli.txt`, "x");
    expect(() => baglantiKur(ORNEK, `${kok}/gercek`)).toThrow(/gerçek/);
    expect(existsSync(`${kok}/gercek/onemli.txt`)).toBe(true);
  });
});

describe("hazirla klip süresi", () => {
  it("klip süresi okunamazsa rapora yazar", async () => {
    const kok = mkdtempSync(`${tmpdir()}/klip-`);
    const { cpSync } = await import("node:fs");
    cpSync(ORNEK, `${kok}/b`, { recursive: true });
    copyFileSync(`${ORNEK}/gorseller/S002.png`, `${kok}/b/klipler/S002.mp4`); // geçersiz video
    const { rapor } = await hazirla(`${kok}/b`, mkdtempSync(`${tmpdir()}/pub-`));
    expect(rapor.join("\n")).toMatch(/S002.*klip süresi okunamadı/);
  });
});


describe("hazirla ses efektleri", () => {
  it("efekt dosyası varsa olayı üretir ve süresini okur", async () => {
    const kok = mkdtempSync(`${tmpdir()}/efekt-`);
    cpSync(ORNEK, `${kok}/ornek`, { recursive: true });
    mkdirSync(`${kok}/ornek/ses/efekt`, { recursive: true });
    copyFileSync(`${ORNEK}/ses/_birlesik.wav`, `${kok}/ornek/ses/efekt/ruzgar.wav`);
    const pub = mkdtempSync(`${tmpdir()}/efekt-public-`);
    const { props, rapor } = await hazirla(`${kok}/ornek`, pub);
    expect(rapor.join("\n")).toContain("Eksik ses efektleri (0): yok");
    expect(props.efektler).toHaveLength(1);
    const o = props.efektler![0];
    expect(o.src).toBe("bolum/ornek/ses/efekt/ruzgar.wav");
    expect(o.sure).toBe(180); // sure: 6 sn
    expect(o.dongu).toBe(false); // dosya 10 sn
  }, 30_000);
});
