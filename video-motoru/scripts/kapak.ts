import { mkdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { bolumOku } from "../src/bolumOku";
import { baglantiKur, bolumBaglantilariniTemizle } from "../src/hazirla";
import { gorselYolu } from "../src/varliklar";
import type { KapakProps } from "../src/Kapak";
import { relative } from "node:path";
import { bolumDili } from "../src/sema";
import { MOTOR, PUBLIC, bolumKlasoru } from "./ortak";

const klasor = bolumKlasoru(process.argv[2]);
const bolum = bolumOku(klasor);
if (!bolum.kapaklar?.length) throw new Error("sahneler.json içinde kapaklar tanımı yok");
bolumBaglantilariniTemizle(PUBLIC, bolum.bolum);
baglantiKur(klasor, `${PUBLIC}/bolum/${bolum.bolum}`);
mkdirSync(`${klasor}/cikti`, { recursive: true });
mkdirSync(`${MOTOR}/.props`, { recursive: true });

bolum.kapaklar.forEach((k, n) => {
  // kapak görseli: gorseller/<gorsel>.png (ör. K01) ya da bir sahne kimliği
  const yol = gorselYolu(klasor, k.gorsel);
  if (!yol) console.warn(`UYARI: kapak görseli yok: gorseller/${k.gorsel}.png — düz zeminle render ediliyor`);
  const kp: KapakProps = { src: yol ? `bolum/${bolum.bolum}/${relative(klasor, yol)}` : undefined, metin: k.metin, vurgu: k.vurgu, damga: bolum.damga, dil: bolumDili(bolum) };
  const propsYolu = `${MOTOR}/.props/${bolum.bolum}-kapak-${n + 1}.json`;
  writeFileSync(propsYolu, JSON.stringify(kp));
  const cikti = `${klasor}/cikti/kapak-${n + 1}.png`;
  const r = spawnSync("npx", ["remotion", "still", "src/index.ts", "Kapak", cikti, `--props=${propsYolu}`], { cwd: MOTOR, stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
});
