import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, symlinkSync, unlinkSync } from "node:fs";
import { relative, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { bolumOku } from "./bolumOku";
import { varlikCoz } from "./varliklar";
import { sahneKareleri } from "./kareler";
import { guvenliKadraj } from "./hareket";
import { gorselBoyutu } from "./gorselBoyutu";
import { VARSAYILAN_KADRAJ, bolumDili, type Bolum } from "./sema";
import type { Zamanlama } from "./zamanlama";
import { FPS, type BolumProps, type BolumSahnesi } from "./bolumTipleri";
import { gecisleriIsaretle, hareketGruplari } from "./gruplar";
import { efektOlaylari, type EfektDosyasi } from "./efektler";

export function zamanlamaOku(klasor: string, bolum: Bolum): Zamanlama {
  const yol = `${klasor}/zamanlama.json`;
  if (!existsSync(yol)) throw new Error(`${yol} yok — önce: cd video-motoru/hizalama && uv run python hizala.py ${klasor}`);
  const z: Zamanlama = JSON.parse(readFileSync(yol, "utf8"));
  const a = z.sahneler.map((s) => s.id).join(","), b = bolum.sahneler.map((s) => s.id).join(",");
  if (a !== b) throw new Error("zamanlama.json sahneleri sahneler.json ile eşleşmiyor — hizala.py'yi yeniden çalıştır");
  return z;
}

function bagMi(yol: string): boolean {
  try {
    return lstatSync(yol).isSymbolicLink();
  } catch {
    return false;
  }
}

/** hedef → kaynak sembolik bağlantısı. Yalnız eski bir bağlantıyı değiştirir; gerçek dosya/klasörü asla silmez. */
export function baglantiKur(kaynak: string, hedef: string) {
  mkdirSync(resolve(hedef, ".."), { recursive: true });
  if (bagMi(hedef)) unlinkSync(hedef);
  else if (existsSync(hedef)) throw new Error(`${hedef}: burada gerçek bir dosya/klasör var, bağlantı kurulmadı (silinmedi)`);
  symlinkSync(resolve(kaynak), hedef, "dir");
}

/** public/bolum altında, mevcut bölüm dışındaki bütün bağlantıları kaldırır (kırık bağlantı Remotion paketlemesini çökertir). */
export function bolumBaglantilariniTemizle(publicKlasor: string, tut: string) {
  const kok = `${publicKlasor}/bolum`;
  if (!existsSync(kok)) return;
  for (const ad of readdirSync(kok)) if (ad !== tut && bagMi(`${kok}/${ad}`)) unlinkSync(`${kok}/${ad}`);
}

/** Ses dosyası süresi (sn): Remotion'un paketlediği ffprobe ile; okunamazsa undefined. */
function sesSuresi(yol: string): number | undefined {
  const r = spawnSync("npx", ["remotion", "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", yol], { encoding: "utf8" });
  const sn = parseFloat((r.stdout ?? "").trim().split("\n").pop() ?? "");
  return r.status === 0 && Number.isFinite(sn) && sn > 0 ? sn : undefined;
}

async function efektDosyalari(klasor: string, kok: string, bolum: Bolum): Promise<Map<string, EfektDosyasi>> {
  const m = new Map<string, EfektDosyasi>();
  for (const e of bolum.efektler ?? []) {
    const yol = ["mp3", "wav"].map((u) => `${klasor}/ses/efekt/${e.ad}.${u}`).find((y) => existsSync(y));
    if (yol) m.set(e.ad, { src: `${kok}/${relative(klasor, yol)}`, saniye: sesSuresi(yol) });
  }
  return m;
}

async function klipSuresi(yol: string): Promise<number | undefined> {
  try {
    const { getVideoMetadata } = await import("@remotion/renderer");
    const m = await getVideoMetadata(yol);
    return m.durationInSeconds ?? undefined;
  } catch {
    return undefined;
  }
}

export async function hazirla(klasor: string, publicKlasor: string): Promise<{ bolum: Bolum; props: BolumProps; rapor: string[] }> {
  klasor = resolve(klasor);
  const bolum = bolumOku(klasor);
  const z = zamanlamaOku(klasor, bolum);
  const kok = `bolum/${bolum.bolum}`;
  bolumBaglantilariniTemizle(publicKlasor, bolum.bolum);
  baglantiKur(klasor, `${publicKlasor}/${kok}`);

  const rapor: string[] = [];
  const varliklar = new Map(varlikCoz(bolum, klasor).map((v) => [v.sahneId, v]));
  const kareler = new Map(sahneKareleri(z, FPS).map((k) => [k.id, k]));
  const kirpmaUyarilari: string[] = [];
  const klipUyarilari: string[] = [];

  const sahneler: BolumSahnesi[] = [];
  for (const sahne of bolum.sahneler) {
    const v = varliklar.get(sahne.id)!;
    const k = kareler.get(sahne.id)!;
    const bs: BolumSahnesi = { sahne: { ...sahne }, ilk: k.ilk, sure: k.sure, tur: v.tur };
    if (v.yol) bs.src = `${kok}/${relative(klasor, v.yol)}`;
    if (v.derinlik) bs.derinlikSrc = `${kok}/${relative(klasor, v.derinlik)}`;
    if (v.tur === "gorsel" && v.yol) {
      const boyut = gorselBoyutu(v.yol);
      if (boyut) {
        const g = guvenliKadraj(sahne.kadraj ?? VARSAYILAN_KADRAJ, boyut.genislik);
        if (g.uyari) {
          bs.sahne.kadraj = g.kadraj;
          kirpmaUyarilari.push(`${sahne.id}: ${g.uyari}`);
        }
      }
    }
    if (v.tur === "klip" && v.yol) {
      const sn = await klipSuresi(v.yol);
      if (sn) bs.klipSureKare = Math.max(1, Math.floor(sn * FPS));
      else klipUyarilari.push(`${sahne.id}: klip süresi okunamadı (${relative(klasor, v.yol)}) — klip sonunda donmayabilir`);
    }
    sahneler.push(bs);
  }

  const chapterBaslari: number[] = [];
  bolum.sahneler.forEach((s, i) => {
    if (i > 0 && s.chapter !== bolum.sahneler[i - 1].chapter) chapterBaslari.push(kareler.get(s.id)!.ilk);
  });

  const eksik = sahneler.filter((s) => s.tur === "eksik").map((s) => s.sahne.id);
  rapor.push(`Eksik görseller (${eksik.length}): ${eksik.join(", ") || "yok"}`);
  const derinlikli = sahneler.filter((s) => s.derinlikSrc).map((s) => s.sahne.id);
  rapor.push(`Derinlikli parallax (${derinlikli.length}): ${derinlikli.join(", ") || "yok"}`);
  rapor.push(`Kırpma uyarıları (${kirpmaUyarilari.length}):`, ...kirpmaUyarilari.map((u) => "  " + u));
  if (klipUyarilari.length) rapor.push(`Klip uyarıları (${klipUyarilari.length}):`, ...klipUyarilari.map((u) => "  " + u));
  rapor.push(`Zamanlama uyarıları (${z.uyarilar.length}):`, ...z.uyarilar.map((u) => "  " + u));

  const sesYolu = `${klasor}/ses/_birlesik.wav`;
  if (!existsSync(sesYolu)) rapor.push("UYARI: ses/_birlesik.wav yok — video sessiz render edilecek");

  let muzik: string | undefined;
  if (bolum.muzik) {
    const muzikKlasoru = resolve(klasor, "../../kanal/muzik");
    if (existsSync(`${muzikKlasoru}/${bolum.muzik}`)) {
      baglantiKur(muzikKlasoru, `${publicKlasor}/muzik`);
      muzik = `muzik/${bolum.muzik}`;
    } else rapor.push(`UYARI: müzik bulunamadı: kanal/muzik/${bolum.muzik}`);
  }

  const toplamKare = Math.round(z.sure * FPS);
  const efekt = efektOlaylari(
    sahneler.map((s) => ({ id: s.sahne.id, ilk: s.ilk, sure: s.sure, sesler: s.sahne.sesler })),
    FPS,
    toplamKare,
    await efektDosyalari(klasor, kok, bolum),
  );
  if (bolum.efektler?.length) rapor.push(`Eksik ses efektleri (${efekt.eksik.length}): ${efekt.eksik.join(", ") || "yok"}`);

  const props: BolumProps = {
    fps: FPS,
    toplamKare,
    sahneler: gecisleriIsaretle(hareketGruplari(sahneler), chapterBaslari),
    chapterBaslari,
    ses: existsSync(sesYolu) ? `${kok}/ses/_birlesik.wav` : undefined,
    muzik,
    dil: bolumDili(bolum),
    efektler: efekt.olaylar,
  };
  return { bolum, props, rapor };
}
