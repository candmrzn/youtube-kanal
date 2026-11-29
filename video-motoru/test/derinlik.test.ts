import { describe, it, expect } from "vitest";
import { kaplama, parallax, PARALLAX_DOLLY, PARALLAX_KAYMA } from "../src/derinlik";

describe("parallax", () => {
  it("pan-sag: yakın katman zamanla sola kayar, ortada sıfırdan geçer", () => {
    const bas = parallax("pan-sag", 0), orta = parallax("pan-sag", 0.5), son = parallax("pan-sag", 1);
    expect(bas.ox).toBeCloseTo(PARALLAX_KAYMA / 2);
    expect(orta.ox).toBeCloseTo(0);
    expect(son.ox).toBeCloseTo(-PARALLAX_KAYMA / 2);
    expect(son.oy).toBe(0);
  });

  it("pan-sol pan-sag'ın tersidir; dikey pan y ekseninde çalışır", () => {
    expect(parallax("pan-sol", 0.2).ox).toBeCloseTo(-parallax("pan-sag", 0.2).ox);
    expect(parallax("pan-asagi", 0).oy).toBeGreaterThan(0);
    expect(parallax("pan-yukari", 0).oy).toBeLessThan(0);
  });

  it("zoom-in dolly'yi artırır, zoom-out azaltır", () => {
    expect(parallax("zoom-in", 0).dolly).toBe(0);
    expect(parallax("zoom-in", 1).dolly).toBeCloseTo(PARALLAX_DOLLY);
    expect(parallax("zoom-out", 0).dolly).toBeCloseTo(PARALLAX_DOLLY);
    expect(parallax("zoom-out", 1).dolly).toBeCloseTo(0);
  });

  it("sabit sahne yalnız küçük bir yan salınım yapar", () => {
    const p = parallax("sabit", 0);
    expect(Math.abs(p.ox)).toBeGreaterThan(0);
    expect(Math.abs(p.ox)).toBeLessThan(PARALLAX_KAYMA / 2);
    expect(p.dolly).toBe(0);
  });

  it("ilerleme 0–1 dışına taşmaz", () => {
    expect(parallax("zoom-in", 2).dolly).toBeCloseTo(PARALLAX_DOLLY);
    expect(parallax("zoom-in", -1).dolly).toBe(0);
  });
});

describe("kaplama", () => {
  it("geniş görsel 16:9 çerçevede yatayda kırpılır", () => {
    const k = kaplama(2752, 1536, 1920, 1080);
    expect(k.sy).toBe(1);
    expect(k.sx).toBeCloseTo(1920 / 1080 / (2752 / 1536));
  });

  it("dar görsel dikeyde kırpılır; aynı oran kırpılmaz", () => {
    expect(kaplama(1000, 1000, 1920, 1080)).toEqual({ sx: 1, sy: 1080 / 1920 });
    expect(kaplama(1920, 1080, 1920, 1080)).toEqual({ sx: 1, sy: 1 });
  });
});
