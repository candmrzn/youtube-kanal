import { describe, it, expect } from "vitest";
import { buyukHarf, vurguMu } from "../src/dil";

describe("buyukHarf", () => {
  it("Türkçede i→İ, ı→I", () => {
    expect(buyukHarf("istanbul ılık", "tr")).toBe("İSTANBUL ILIK");
  });
  it("İngilizcede standart", () => {
    expect(buyukHarf("still", "en")).toBe("STILL");
  });
});

describe("vurguMu", () => {
  it("noktalama yok sayılır, Türkçe harfler korunur", () => {
    expect(vurguMu("GECEDİ!", "gecedi", "tr")).toBe(true);
    expect(vurguMu("ŞİŞE,", "şişe", "tr")).toBe(true);
    expect(vurguMu("YOURS", "yours", "en")).toBe(true);
    expect(vurguMu("ROUND", "yours", "en")).toBe(false);
  });
});
