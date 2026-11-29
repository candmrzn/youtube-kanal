import { describe, it, expect } from "vitest";
import { sahneKareleri } from "../src/kareler";

const Z = { sure: 9.95, uyarilar: [], sahneler: [
  { id: "S001", baslangic: 0, bitis: 3.1 },
  { id: "S002", baslangic: 3.1, bitis: 7.0 },
  { id: "S003", baslangic: 7.0, bitis: 9.95 },
] };

describe("sahneKareleri", () => {
  it("sahneleri boşluksuz kare aralıklarına çevirir", () => {
    const k = sahneKareleri(Z, 30);
    expect(k.map((x) => x.ilk)).toEqual([0, 93, 210]);
    expect(k.reduce((t, x) => t + x.sure, 0)).toBe(299);
    for (let i = 1; i < k.length; i++) expect(k[i].ilk).toBe(k[i - 1].ilk + k[i - 1].sure);
  });

  it("çok kısa sahne en az 1 kare sürer", () => {
    const k = sahneKareleri({ sure: 1, uyarilar: [], sahneler: [{ id: "S001", baslangic: 0, bitis: 0.01 }, { id: "S002", baslangic: 0.01, bitis: 1 }] }, 30);
    expect(k.every((x) => x.sure >= 1)).toBe(true);
    expect(k.reduce((t, x) => t + x.sure, 0)).toBe(30);
  });
});
