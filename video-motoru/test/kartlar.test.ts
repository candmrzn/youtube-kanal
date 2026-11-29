import { describe, it, expect } from "vitest";
import { kartVeriSemalari, kartDogrula } from "../src/kartlar/semalar";

const ORNEKLER = {
  takvim: { ay: "March", yil: 1962, gun: 14 },
  "zaman-cizgisi": { bas: "March 1962", son: "December 1962", etiket: "Nine months on the round" },
  ucret: { tutar: "£9 10s", donem: "per week", bugun: "≈ £190 today", aciklama: "Milkman's wage, 1962" },
  cubuk: { birim: "£ per week", ogeler: [{ ad: "Milkman", deger: 9.5, vurgu: true }, { ad: "Docker", deger: 14 }] },
  saat: { bas: "04:00", son: "13:30", etiket: "Your shift" },
  rota: { duraklar: ["Depot", "Mare Street", "Victoria Park"] },
  liste: { baslik: "On the float", ogeler: ["240 pints", "2 dozen eggs", "1 order book"] },
} as const;

describe("kart veri şemaları", () => {
  for (const [tur, veri] of Object.entries(ORNEKLER)) {
    it(`${tur} geçerli örneği kabul eder`, () => {
      expect(kartVeriSemalari[tur as keyof typeof ORNEKLER].safeParse(veri).success).toBe(true);
    });
  }

  it("ucret kartı bugünkü karşılık olmadan reddedilir", () => {
    const { bugun, ...eksik } = ORNEKLER.ucret;
    expect(kartVeriSemalari.ucret.safeParse(eksik).success).toBe(false);
  });

  it("kartDogrula bilinmeyen türü reddeder", () => {
    expect(() => kartDogrula({ tur: "pasta" as never, veri: {} })).toThrow();
  });

  it("kartDogrula yanlış veriyi tür adıyla reddeder", () => {
    expect(() => kartDogrula({ tur: "saat", veri: { bas: "04:00" } })).toThrow(/saat/);
  });
});

import { listeHizi } from "../src/kartlar/zamanlama";
import { HARF_PER_KARE } from "../src/kartlar/sabitler";

describe("listeHizi", () => {
  it("uzun sahnede varsayılan daktilo hızını kullanır", () => {
    expect(listeHizi("Title", ["a", "b"], 300)).toBe(HARF_PER_KARE);
  });
  it("kısa sahnede tüm metni sahnenin %70'inde bitirecek kadar hızlanır", () => {
    const ogeler = ["Never wake a house", "Behind the gate, not on it", "Read every note twice", "Friday: collect. Never chase."];
    const hiz = listeHizi("Reg's rules", ogeler, 110);
    const harf = "Reg's rules".length + ogeler.reduce((t, o) => t + o.length + 2, 0);
    expect(harf / hiz).toBeLessThanOrEqual(110 * 0.7);
    expect(hiz).toBeGreaterThan(HARF_PER_KARE);
  });
});
