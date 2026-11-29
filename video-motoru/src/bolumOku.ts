import { readFileSync } from "node:fs";
import { bolumSemasi, type Bolum } from "./sema";

export function bolumOku(klasor: string): Bolum {
  const ham = JSON.parse(readFileSync(`${klasor}/sahneler.json`, "utf8"));
  const r = bolumSemasi.safeParse(ham);
  if (!r.success) {
    const satirlar = r.error.issues.map((i) => {
      const yol = i.path;
      const idx = yol[0] === "sahneler" && typeof yol[1] === "number" ? yol[1] : -1;
      const id = idx >= 0 ? ham.sahneler?.[idx]?.id ?? `#${idx}` : "";
      return `${id ? id + " " : ""}${yol.join(".")}: ${i.message}`;
    });
    throw new Error(`sahneler.json geçersiz:\n${satirlar.join("\n")}`);
  }
  return r.data;
}
