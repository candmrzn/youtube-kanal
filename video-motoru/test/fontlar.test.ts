import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { FONT_DOSYALARI } from "../src/fontlar";

const PUBLIC = fileURLToPath(new URL("../public", import.meta.url));

describe("FONT_DOSYALARI", () => {
  it("her aile/ağırlık için latin-ext (Türkçe glifli) dosya tanımlı ve diskte var", () => {
    const gruplar = new Map<string, string[]>();
    for (const d of FONT_DOSYALARI) gruplar.set(`${d.aile}-${d.agirlik}`, [...(gruplar.get(`${d.aile}-${d.agirlik}`) ?? []), d.dosya]);
    expect(gruplar.size).toBe(5);
    expect([...gruplar.keys()]).toEqual(expect.arrayContaining(["Caveat-400", "Caveat-700"]));
    for (const dosyalar of gruplar.values()) expect(dosyalar.some((f) => f.includes("latin-ext"))).toBe(true);
    for (const d of FONT_DOSYALARI) expect(existsSync(`${PUBLIC}/${d.dosya}`), d.dosya).toBe(true);
  });
});
