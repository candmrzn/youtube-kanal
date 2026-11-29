import { writeFileSync } from "node:fs";
import { bolumOku } from "../src/bolumOku";
import { promptPaketi } from "../src/promptlar";
import { bolumKlasoru, stilBlogu } from "./ortak";

const klasor = bolumKlasoru(process.argv[2]);
const paket = promptPaketi(bolumOku(klasor), stilBlogu());
writeFileSync(`${klasor}/promptlar.md`, paket);
console.log(paket.split("\n").slice(0, 5).join("\n"));
console.log(`\nYazıldı: ${klasor}/promptlar.md`);
