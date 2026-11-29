import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { bolumOku } from "../src/bolumOku";
import { zamanlamaOku } from "../src/hazirla";
import { youtubePaketi } from "../src/paket";
import { bolumKlasoru } from "./ortak";

const klasor = bolumKlasoru(process.argv[2]);
const bolum = bolumOku(klasor);
const p = youtubePaketi(bolum, zamanlamaOku(klasor, bolum));
mkdirSync(`${klasor}/cikti`, { recursive: true });
const metin = [`# ${p.baslik}`, "", "## Açıklama", "", p.aciklama, "", "## Etiketler", "", p.etiketler.join(", "), "", ...(p.uyarilar.length ? ["## Uyarılar", "", ...p.uyarilar] : [])].join("\n");
writeFileSync(`${klasor}/cikti/youtube.md`, metin + "\n");
if (existsSync(`${klasor}/altyazi.srt`)) copyFileSync(`${klasor}/altyazi.srt`, `${klasor}/cikti/altyazi.srt`);
console.log(metin);
