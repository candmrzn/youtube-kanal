import { describe, it, expect } from "vitest";
import { donusum, guvenliKadraj } from "../src/hareket";

const MERKEZ = { x: 0.5, y: 0.5, zoom: 1 };

describe("donusum", () => {
  it("zoom-in 1.00'dan 1.05'e büyür", () => {
    expect(donusum("zoom-in", 0, MERKEZ).olcek).toBeCloseTo(1, 5);
    expect(donusum("zoom-in", 1, MERKEZ).olcek).toBeCloseTo(1.05, 5);
  });

  it("zoom-out 1.05'den 1.00'a küçülür", () => {
    expect(donusum("zoom-out", 0, MERKEZ).olcek).toBeCloseTo(1.05, 5);
    expect(donusum("zoom-out", 1, MERKEZ).olcek).toBeCloseTo(1, 5);
  });

  it("kadraj zoom'u çarpan olarak uygulanır", () => {
    expect(donusum("zoom-in", 1, { x: 0.5, y: 0.5, zoom: 1.5 }).olcek).toBeCloseTo(1.575, 5);
  });

  it("pan-sag boyunca x artar ve ölçek kenar göstermeyecek kadar büyük kalır", () => {
    const xs = [0, 0.25, 0.5, 0.75, 1].map((p) => donusum("pan-sag", p, MERKEZ));
    for (let i = 1; i < xs.length; i++) expect(xs[i].x).toBeGreaterThan(xs[i - 1].x);
    xs.forEach((d) => expect(d.olcek).toBeGreaterThanOrEqual(1.05 - 1e-9));
    expect(xs[4].x - xs[0].x).toBeCloseTo(0.04, 5);
  });

  it("pan-yukari boyunca y azalır", () => {
    expect(donusum("pan-yukari", 1, MERKEZ).y).toBeLessThan(donusum("pan-yukari", 0, MERKEZ).y);
  });

  it("görünür alan hiçbir zaman görüntü dışına taşmaz", () => {
    const d = donusum("sabit", 0, { x: 0, y: 1, zoom: 1.25 });
    expect(d.x).toBeCloseTo(0.4, 5);
    expect(d.y).toBeCloseTo(0.6, 5);
    const k = donusum("sabit", 0, { x: 0.1, y: 0.5, zoom: 1 });
    expect(k.x).toBeCloseTo(0.5, 5);
  });

  it("ilerleme 0–1 dışında sınırlanır", () => {
    expect(donusum("zoom-in", 2, MERKEZ).olcek).toBeCloseTo(1.05, 5);
    expect(donusum("zoom-in", -1, MERKEZ).olcek).toBeCloseTo(1, 5);
  });
});

describe("guvenliKadraj", () => {
  it("1K görselde zoom 1.25 ile sınırlanır ve uyarı döner", () => {
    const r = guvenliKadraj({ x: 0.5, y: 0.5, zoom: 1.6 }, 1376);
    expect(r.kadraj.zoom).toBe(1.25);
    expect(r.uyari).toBeDefined();
  });

  it("2K+ görselde zoom genişlik/1920 ile sınırlanır", () => {
    const r = guvenliKadraj({ x: 0.5, y: 0.5, zoom: 1.6 }, 2752);
    expect(r.kadraj.zoom).toBeCloseTo(2752 / 1920, 5);
    expect(r.uyari).toBeDefined();
  });

  it("sınır içindeki kadraj değişmez", () => {
    const k = { x: 0.3, y: 0.6, zoom: 1.2 };
    expect(guvenliKadraj(k, 2752)).toEqual({ kadraj: k });
  });
});
