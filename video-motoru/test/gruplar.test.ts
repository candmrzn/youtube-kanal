import { describe, it, expect } from "vitest";
import { gecisleriIsaretle, hareketGruplari } from "../src/gruplar";
import type { BolumSahnesi } from "../src/bolumTipleri";

const s = (id: string, ilk: number, sure: number, o: Partial<BolumSahnesi> & { hareket?: string; kadraj?: object } = {}): BolumSahnesi => ({
  sahne: { id, chapter: 1, anlatim: "x", hareket: (o.hareket ?? "zoom-in") as never, kadraj: o.kadraj as never },
  ilk, sure, tur: o.tur ?? "gorsel", src: o.src ?? `g/${id}.png`,
});

describe("hareketGruplari", () => {
  it("aynı görsel, hareket ve kadrajlı ardışık sahneler tek hareket olur", () => {
    const g = hareketGruplari([s("S001", 0, 90, { src: "g/A.png" }), s("S002", 90, 60, { src: "g/A.png" })]);
    expect(g[0].grupOfset).toBe(0);
    expect(g[1].grupOfset).toBe(90);
    expect(g[0].grupSure).toBe(150);
    expect(g[1].grupSure).toBe(150);
  });

  it("kadraj ya da hareket farklıysa gruplanmaz", () => {
    const k = hareketGruplari([s("S001", 0, 90, { src: "g/A.png" }), s("S002", 90, 60, { src: "g/A.png", kadraj: { x: 0.3, y: 0.5, zoom: 1.2 } })]);
    expect(k[1].grupOfset).toBeUndefined();
    const h = hareketGruplari([s("S001", 0, 90, { src: "g/A.png" }), s("S002", 90, 60, { src: "g/A.png", hareket: "pan-sol" })]);
    expect(h[1].grupOfset).toBeUndefined();
  });

  it("klip ve kart sahneleri gruplanmaz", () => {
    const g = hareketGruplari([s("S001", 0, 90, { src: "k/A.mp4", tur: "klip" }), s("S002", 90, 60, { src: "k/A.mp4", tur: "klip" })]);
    expect(g[1].grupOfset).toBeUndefined();
  });

  it("farklı görseller gruplanmaz", () => {
    expect(hareketGruplari([s("S001", 0, 90), s("S002", 90, 60)])[1].grupOfset).toBeUndefined();
  });
});

describe("gecisleriIsaretle", () => {
  it("ilk sahne, chapter başı ve grup içi sahne geçişsiz; yeni görsel geçişli", () => {
    const g = gecisleriIsaretle(
      hareketGruplari([
        s("S001", 0, 90, { src: "g/A.png" }),
        s("S002", 90, 60, { src: "g/A.png" }),
        s("S003", 150, 60),
        s("S004", 210, 60),
      ]),
      [210],
    );
    expect(g.map((x) => x.gecisli)).toEqual([false, false, true, false]);
  });
});

describe("gecisleriIsaretle klip", () => {
  it("klip sahnesine çapraz geçiş yok (ağız/ses senkronu kaymasın)", () => {
    const g = gecisleriIsaretle([s("S001", 0, 90), s("S002", 90, 60, { src: "k/S002.mp4", tur: "klip" })], []);
    expect(g[1].gecisli).toBe(false);
  });
});
