import { describe, it, expect } from "vitest";
import { fileURLToPath } from "node:url";
import { gorselBoyutu } from "../src/gorselBoyutu";

const ORNEK = fileURLToPath(new URL("./ornek-bolum", import.meta.url));

describe("gorselBoyutu", () => {
  it("PNG genişlik ve yüksekliğini okur", () => {
    expect(gorselBoyutu(`${ORNEK}/gorseller/S001.png`)).toEqual({ genislik: 640, yukseklik: 360 });
  });
  it("JPEG genişlik ve yüksekliğini okur", () => {
    expect(gorselBoyutu(`${ORNEK}/boyut.jpg`)).toEqual({ genislik: 1376, yukseklik: 768 });
  });
  it("tanınmayan biçimde undefined döner", () => {
    expect(gorselBoyutu(`${ORNEK}/sahneler.json`)).toBeUndefined();
  });
});
