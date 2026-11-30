/**
 * Kaggle'da Chatterbox ile seslendirme için veri paketi hazırlar.
 *   npm run seslendirme -- <bolum>
 * Çıktı: <bolum>/cikti/seslendirme-<bolum>.zip → Kaggle'a dataset olarak yüklenir (bkz. video-motoru/seslendirme/README.md).
 * Referans ses: <bolum>/ses/referans.wav ya da kanal/ses-referans.wav (mp3/m4a/flac da olur).
 */
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { extname } from "node:path";
import { bolumOku } from "../src/bolumOku";
import { bolumDili } from "../src/sema";
import { parcalar, referansYolu } from "../src/seslendirme";
import { MOTOR, PROJE, bolumKlasoru } from "./ortak";

const args = process.argv.slice(2);
const klasor = bolumKlasoru(args.find((a) => !a.startsWith("--")));
const bolum = bolumOku(klasor);
const liste = parcalar(bolum);
const referans = referansYolu(klasor, PROJE);

const paket = `${klasor}/cikti/seslendirme`;
rmSync(paket, { recursive: true, force: true });
mkdirSync(paket, { recursive: true });
let referansAdi: string | null = null;
if (referans) {
  referansAdi = `referans${extname(referans).toLowerCase()}`;
  copyFileSync(referans, `${paket}/${referansAdi}`);
} else {
  console.warn(
    "UYARI: referans ses yok — Chatterbox yerleşik İngilizce sesini kullanır (Türkçede aksanlı).\n" +
      "       5–10 sn'lik temiz bir kaydı kanal/ses-referans.wav ya da <bolum>/ses/referans.wav olarak koy.",
  );
}
copyFileSync(`${MOTOR}/seslendirme/ses_uret.py`, `${paket}/ses_uret.py`);
writeFileSync(
  `${paket}/parcalar.json`,
  JSON.stringify({ bolum: bolum.bolum, dil: bolumDili(bolum), referans: referansAdi, parcalar: liste }, null, 2) + "\n",
);

const zip = `${klasor}/cikti/seslendirme-${bolum.bolum}.zip`;
rmSync(zip, { force: true });
const r = spawnSync("zip", ["-r", "-q", zip, "."], { cwd: paket, stdio: "inherit" });
if (r.status !== 0) process.exit(r.status ?? 1);

const karakter = liste.reduce((t, p) => t + p.metin.length, 0);
console.log(`${liste.length} parça · ${karakter} karakter · dil ${bolumDili(bolum)} · referans: ${referans ?? "yok"}`);
console.log(`\nHazır: ${zip}`);
console.log("Sonraki adım: video-motoru/seslendirme/README.md");
