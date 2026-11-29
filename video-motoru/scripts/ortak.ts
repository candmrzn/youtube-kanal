import { existsSync, readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const MOTOR = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const PROJE = resolve(MOTOR, "..");
export const PUBLIC = `${MOTOR}/public`;

/** Argüman bir klasör yolu ya da bolumler/ altındaki bölüm adı olabilir. */
export function bolumKlasoru(arg: string | undefined): string {
  if (!arg) throw new Error("Bölüm adı ya da klasörü gerekli, ör: npm run render -- 01-london-milkman-1962");
  const aday = [resolve(process.cwd(), arg), `${PROJE}/bolumler/${arg}`].find((y) => existsSync(`${y}/sahneler.json`));
  if (!aday) throw new Error(`Bölüm bulunamadı: ${arg}`);
  return aday;
}

export const stilBlogu = () => readFileSync(`${PROJE}/kanal/stil-blogu.txt`, "utf8");
