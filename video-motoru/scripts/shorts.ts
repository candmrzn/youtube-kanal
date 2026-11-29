import { mkdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { hazirla, zamanlamaOku } from "../src/hazirla";
import { shortAraligi } from "../src/shortAraligi";
import type { ShortProps } from "../src/Short";
import { MOTOR, PUBLIC, bolumKlasoru } from "./ortak";

const klasor = bolumKlasoru(process.argv[2]);
const { bolum, props } = await hazirla(klasor, PUBLIC);
const z = zamanlamaOku(klasor, bolum);
if (!bolum.shorts?.length) throw new Error("sahneler.json içinde shorts tanımı yok");
mkdirSync(`${klasor}/cikti`, { recursive: true });
mkdirSync(`${MOTOR}/.props`, { recursive: true });

bolum.shorts.forEach((sh, n) => {
  const a = shortAraligi(z, sh, props.fps);
  const sahneler = props.sahneler
    .filter((s) => a.sahneIdleri.includes(s.sahne.id))
    .map((s) => ({ ...s, ilk: s.ilk - a.ilkKare }));
  const sp: ShortProps = { fps: props.fps, sureKare: a.sureKare, sahneler, ses: props.ses, sesBaslangicKare: a.ilkKare, etiket: sh.etiket };
  const propsYolu = `${MOTOR}/.props/${bolum.bolum}-short-${n + 1}.json`;
  writeFileSync(propsYolu, JSON.stringify(sp));
  const cikti = `${klasor}/cikti/short-${n + 1}.mp4`;
  const r = spawnSync("npx", ["remotion", "render", "src/index.ts", "Short", cikti, `--props=${propsYolu}`, "--crf=18"], { cwd: MOTOR, stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
  console.log(`Hazır: ${cikti} (${sh.ad})`);
});
