import { mkdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { hazirla } from "../src/hazirla";
import { MOTOR, PUBLIC, bolumKlasoru } from "./ortak";

const args = process.argv.slice(2);
const onizleme = args.includes("--onizleme");
const klasor = bolumKlasoru(args.find((a) => !a.startsWith("--")));
const { bolum, props, rapor } = await hazirla(klasor, PUBLIC);

mkdirSync(`${klasor}/cikti`, { recursive: true });
mkdirSync(`${MOTOR}/.props`, { recursive: true });
const propsYolu = `${MOTOR}/.props/${bolum.bolum}.json`;
writeFileSync(propsYolu, JSON.stringify(props));
writeFileSync(`${klasor}/cikti/rapor.txt`, rapor.join("\n") + "\n");
console.log(rapor.join("\n"));

const cikti = `${klasor}/cikti/${onizleme ? "onizleme" : "video"}.mp4`;
const r = spawnSync(
  "npx",
  ["remotion", "render", "src/index.ts", "Bolum", cikti, `--props=${propsYolu}`, ...(onizleme ? ["--scale=0.5", "--crf=28"] : ["--crf=18"])],
  { cwd: MOTOR, stdio: "inherit" },
);
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`\nHazır: ${cikti}`);
