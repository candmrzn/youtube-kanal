/**
 * Bölümü GitHub Actions'ta hizalar ve render eder; bilgisayarın işlemcisini kullanmaz.
 *   npm run bulut -- <bolum>             önizleme (540p)
 *   npm run bulut -- <bolum> --render    1080p + YouTube paketi + kapak
 *   --hizalama-yok                       mevcut zamanlama.json ile render et
 * Akış: medya zip'i → "medya-<bolum>" Release'ine yükle → iş akışını başlat → bitmesini bekle
 *       → çıktıları <bolum>/cikti/ içine indir → Release'i sil (medya public kalmasın).
 * Gerekenler: gh (~/.local/bin/gh) ile giriş yapılmış olmalı; kod GitHub'a push edilmiş olmalı.
 */
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { spawnSync, type SpawnSyncOptions } from "node:child_process";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { bolumOku } from "../src/bolumOku";
import { MEDYA_ETIKETI, medyaDosyalari } from "../src/bulut";
import { PROJE, bolumKlasoru } from "./ortak";

const args = process.argv.slice(2);
const klasor = bolumKlasoru(args.find((a) => !a.startsWith("--")));
const mod = args.includes("--render") ? "render" : "onizleme";
const hizala = !args.includes("--hizalama-yok");
const bolum = bolumOku(klasor);
const etiket = MEDYA_ETIKETI(bolum.bolum);
const env = { ...process.env, PATH: `${homedir()}/.local/bin:${process.env.PATH}` };

function calis(komut: string, argv: string[], o: SpawnSyncOptions & { sessiz?: boolean } = {}): string {
  const r = spawnSync(komut, argv, { env, encoding: "utf8", cwd: PROJE, stdio: o.sessiz ? "pipe" : ["inherit", "pipe", "inherit"], ...o });
  if (r.status !== 0) throw new Error(`${komut} ${argv.join(" ")} başarısız (${r.status})${r.stderr ? "\n" + r.stderr : ""}`);
  return String(r.stdout ?? "").trim();
}
const gh = (...a: string[]) => calis("gh", a);
const ghSessiz = (...a: string[]) => spawnSync("gh", a, { env, cwd: PROJE, encoding: "utf8" });

// 1) kod GitHub'da güncel mi?
calis("git", ["fetch", "-q", "origin"]);
const yerel = calis("git", ["rev-parse", "HEAD"]);
const uzak = calis("git", ["rev-parse", "origin/main"]);
if (yerel !== uzak) throw new Error("Yerel kod GitHub'dakinden farklı. Önce: git push origin main (bulut, GitHub'daki kodu kullanır)");

// 2) medya zip'i
const dosyalar = medyaDosyalari(klasor);
if (!dosyalar.length) throw new Error("Yüklenecek medya yok (gorseller/, klipler/, ses/ boş)");
const sahne = mkdtempSync(join(tmpdir(), "medya-"));
for (const f of dosyalar) {
  mkdirSync(dirname(join(sahne, f)), { recursive: true });
  copyFileSync(join(klasor, f), join(sahne, f));
}
if (bolum.muzik && existsSync(`${PROJE}/kanal/muzik/${bolum.muzik}`)) {
  mkdirSync(join(sahne, "_muzik"), { recursive: true });
  copyFileSync(`${PROJE}/kanal/muzik/${bolum.muzik}`, join(sahne, "_muzik", bolum.muzik));
}
const zip = join(mkdtempSync(join(tmpdir(), "zip-")), "medya.zip"); // asset adı iş akışında "medya.zip" aranır
calis("zip", ["-q", "-r", zip, "."], { cwd: sahne });
rmSync(sahne, { recursive: true, force: true });
console.log(`Medya: ${dosyalar.length} dosya → ${zip}`);

// 3) Release'e yükle (gerekirse oluştur)
if (ghSessiz("release", "view", etiket).status !== 0)
  gh("release", "create", etiket, "--prerelease", "--title", `Medya: ${bolum.bolum}`, "--notes", "Render için geçici medya; render bitince silinir.");
gh("release", "upload", etiket, zip, "--clobber");
rmSync(dirname(zip), { recursive: true, force: true });
console.log(`Yüklendi: Release ${etiket}`);

// 4) iş akışını başlat ve kimliğini bul
const once = new Date().toISOString();
gh("workflow", "run", "render.yml", "-f", `bolum=${bolum.bolum}`, "-f", `mod=${mod}`, "-f", `hizala=${hizala}`);
let kimlik = "";
for (let k = 0; k < 20 && !kimlik; k++) {
  spawnSync("sleep", ["3"]);
  const liste = JSON.parse(gh("run", "list", "--workflow", "render.yml", "--event", "workflow_dispatch", "--limit", "5", "--json", "databaseId,createdAt,url"));
  const yeni = liste.find((r: { createdAt: string }) => r.createdAt >= once.slice(0, 19));
  if (yeni) {
    kimlik = String(yeni.databaseId);
    console.log(`Başladı (${mod}): ${yeni.url}`);
  }
}
if (!kimlik) throw new Error("İş akışı başlatıldı ama kimliği bulunamadı; GitHub'da Actions sekmesine bak");

// 5) bekle
const izle = spawnSync("gh", ["run", "watch", kimlik, "--exit-status", "--interval", "30"], { env, cwd: PROJE, stdio: "inherit" });
if (izle.status !== 0) {
  console.error(`\nRender başarısız. Günlük: gh run view ${kimlik} --log-failed\nMedya Release'te bırakıldı (yeniden denemek için).`);
  process.exit(1);
}

// 6) çıktıları indir
const indir = mkdtempSync(join(tmpdir(), "cikti-"));
gh("run", "download", kimlik, "-n", `cikti-${bolum.bolum}`, "-D", indir);
mkdirSync(`${klasor}/cikti`, { recursive: true });
cpSync(indir, `${klasor}/cikti`, { recursive: true });
for (const f of ["zamanlama.json", "altyazi.srt"]) if (existsSync(join(indir, f))) copyFileSync(join(indir, f), join(klasor, f));
rmSync(indir, { recursive: true, force: true });

// 7) medya public kalmasın
gh("release", "delete", etiket, "--yes", "--cleanup-tag");
console.log(`\nHazır: ${klasor}/cikti (${mod}). Medya Release'i silindi.`);
