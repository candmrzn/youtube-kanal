/**
 * Kanal profil fotoğrafı ve kapağını (banner) üretir.
 *   npm run marka
 * Girdi: kanal/marka/{profil-kapi,profil-cirak,banner}.(png|jpg) — Flow'da üretilir (kanal/marka/promptlar.md)
 * Çıktı: kanal/marka/cikti/profil-amblem.png (her zaman), profil-kapi.png, profil-cirak.png, banner.png
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { baglantiKur } from "../src/hazirla";
import { MOTOR, PROJE, PUBLIC } from "./ortak";

const kaynak = `${PROJE}/kanal/marka`;
const cikti = `${kaynak}/cikti`;
mkdirSync(cikti, { recursive: true });
mkdirSync(`${MOTOR}/.props`, { recursive: true });
baglantiKur(kaynak, `${PUBLIC}/marka`);

const bul = (ad: string) => ["png", "jpg", "jpeg", "webp"].map((u) => `${ad}.${u}`).find((f) => existsSync(`${kaynak}/${f}`));

const isler: { comp: string; ad: string; src?: string }[] = [{ comp: "KanalProfil", ad: "profil-amblem" }];
for (const ad of ["profil-kapi", "profil-cirak"]) {
  const f = bul(ad);
  if (f) isler.push({ comp: "KanalProfil", ad, src: `marka/${f}` });
  else console.warn(`Atlandı: kanal/marka/${ad}.png yok (Flow'da üret)`);
}
const b = bul("banner");
if (!b) console.warn("UYARI: kanal/marka/banner.png yok — kapak düz zeminle üretiliyor");
isler.push({ comp: "KanalBanner", ad: "banner", src: b ? `marka/${b}` : undefined });

for (const is of isler) {
  const props = `${MOTOR}/.props/marka-${is.ad}.json`;
  writeFileSync(props, JSON.stringify(is.src ? { src: is.src } : {}));
  const r = spawnSync("nice", ["-n", "19", "npx", "remotion", "still", "src/index.ts", is.comp, `${cikti}/${is.ad}.png`, `--props=${props}`], { cwd: MOTOR, stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
console.log(`\nHazır: ${cikti}`);
