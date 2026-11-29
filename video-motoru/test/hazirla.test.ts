import { describe, it, expect } from "vitest";
import { fileURLToPath } from "node:url";
import { existsSync, lstatSync } from "node:fs";
import { hazirla } from "../src/hazirla";

const ORNEK = fileURLToPath(new URL("./ornek-bolum", import.meta.url));
const PUBLIC = fileURLToPath(new URL("../public", import.meta.url));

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
});
