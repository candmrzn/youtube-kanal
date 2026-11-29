import { describe, it, expect } from "vitest";
import { shortAraligi } from "../src/shortAraligi";

const z = { sure: 120, uyarilar: [], sahneler: Array.from({ length: 12 }, (_, i) => ({ id: `S${String(i + 1).padStart(3, "0")}`, baslangic: i * 10, bitis: (i + 1) * 10 })) };

describe("shortAraligi", () => {
  it("40 saniyelik aralığın karelerini verir", () => {
    expect(shortAraligi(z, { ad: "a", etiket: "x", ilk: "S003", son: "S006" }, 30)).toEqual({ ilkKare: 600, sureKare: 1200, sahneIdleri: ["S003", "S004", "S005", "S006"] });
  });

  it("30 saniyeden kısa aralığı reddeder", () => {
    expect(() => shortAraligi(z, { ad: "a", etiket: "x", ilk: "S003", son: "S004" }, 30)).toThrow(/20/);
  });

  it("55 saniyeden uzun aralığı reddeder", () => {
    expect(() => shortAraligi(z, { ad: "a", etiket: "x", ilk: "S001", son: "S006" }, 30)).toThrow(/60/);
  });

  it("bulunamayan sahne id'sini hata mesajında verir", () => {
    expect(() => shortAraligi(z, { ad: "a", etiket: "x", ilk: "S099", son: "S006" }, 30)).toThrow(/S099/);
  });

  it("son sahne ilkten önceyse reddeder", () => {
    expect(() => shortAraligi(z, { ad: "a", etiket: "x", ilk: "S006", son: "S003" }, 30)).toThrow();
  });
});
