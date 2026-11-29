import { readFileSync } from "node:fs";

export type Boyut = { genislik: number; yukseklik: number };

/** PNG ve JPEG başlığından boyut okur; diğer biçimlerde undefined. */
export function gorselBoyutu(yol: string): Boyut | undefined {
  const b = readFileSync(yol);
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) {
    return { genislik: b.readUInt32BE(16), yukseklik: b.readUInt32BE(20) };
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const isaret = b[i + 1];
      const uzunluk = b.readUInt16BE(i + 2);
      if (isaret >= 0xc0 && isaret <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(isaret)) {
        return { genislik: b.readUInt16BE(i + 7), yukseklik: b.readUInt16BE(i + 5) };
      }
      i += 2 + uzunluk;
    }
  }
  return undefined;
}
