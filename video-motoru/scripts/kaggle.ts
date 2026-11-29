/**
 * Kaggle'da açık modelle klip üretmek için veri paketi hazırlar.
 *   npm run kaggle -- <bolum> [--hepsi]
 * Çıktı: <bolum>/cikti/kaggle-<bolum>.zip → Kaggle'a dataset olarak yüklenir (bkz. video-motoru/kaggle/README.md).
 * --hepsi: klibi zaten olan sahneleri de pakete koyar.
 */
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { bolumOku } from "../src/bolumOku";
import { klipIsleri } from "../src/kaggle";
import { MOTOR, bolumKlasoru } from "./ortak";

const args = process.argv.slice(2);
const klasor = bolumKlasoru(args.find((a) => !a.startsWith("--")));
const bolum = bolumOku(klasor);
const { isler, uyarilar } = klipIsleri(bolum, klasor, args.includes("--hepsi"));
uyarilar.forEach((u) => console.warn("UYARI: " + u));
if (!isler.length) {
  console.log("Üretilecek klip yok (hepsinin klibi var ya da klip_prompt yok). Yeniden üretmek için --hepsi.");
  process.exit(0);
}

const paket = `${klasor}/cikti/kaggle`;
rmSync(paket, { recursive: true, force: true });
mkdirSync(`${paket}/gorseller`, { recursive: true });
for (const is of isler) copyFileSync(is.kaynak, `${paket}/${is.gorsel}`);
copyFileSync(`${MOTOR}/kaggle/klip_uret.py`, `${paket}/klip_uret.py`);
writeFileSync(
  `${paket}/klipler.json`,
  JSON.stringify({ bolum: bolum.bolum, klipler: isler.map(({ id, gorsel, prompt }) => ({ id, gorsel, prompt })) }, null, 2) + "\n",
);

const zip = `${klasor}/cikti/kaggle-${bolum.bolum}.zip`;
rmSync(zip, { force: true });
const r = spawnSync("zip", ["-r", "-q", zip, "."], { cwd: paket, stdio: "inherit" });
if (r.status !== 0) process.exit(r.status ?? 1);

console.log(`${isler.length} klip: ${isler.map((i) => i.id).join(", ")}`);
console.log(`\nHazır: ${zip}`);
console.log("Sonraki adım: video-motoru/kaggle/README.md");
