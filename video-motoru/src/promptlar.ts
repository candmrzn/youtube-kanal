import type { Bolum } from "./sema";

export const KLIP_ALT = 8;
export const KLIP_UST = 12;

const kod = (metin: string) => "```\n" + metin.trim() + "\n```";

export function promptPaketi(bolum: Bolum, stilBlogu: string): string {
  const stil = stilBlogu.trim();
  const gorseller = bolum.sahneler.filter((s) => !s.kart && s.prompt && (!s.gorsel || s.gorsel === s.id));
  const klipler = bolum.sahneler.filter((s) => s.klip_prompt && !s.kart);
  const satirlar: string[] = [`# Prompt paketi — ${bolum.baslik}`, ""];
  if (klipler.length < KLIP_ALT || klipler.length > KLIP_UST)
    satirlar.push(`> UYARI: klip sayısı ${klipler.length} (hedef ${KLIP_ALT}–${KLIP_UST}).`, "");
  satirlar.push(`Sayılar: ${gorseller.length} benzersiz görsel, ${klipler.length} klip, ${bolum.referanslar.length} referans`, "");
  satirlar.push(
    "Flow ayarları: 16:9, en yüksek çözünürlük. Dosyayı başlıktaki kimlikle kaydet (ör. `S014.png`) ve `gorseller/` klasörüne koy. Referans görselleri `gorseller/` içine `R01.png` gibi kaydet.",
    "",
    "## Referanslar",
    "",
  );
  for (const r of bolum.referanslar) satirlar.push(`### ${r.id} — ${r.ad}`, kod(`${r.prompt}\n\n${stil}`), "");
  satirlar.push("## Görseller", "");
  for (const s of gorseller) {
    const refler = s.referanslar?.length ? `Referans olarak ekle: ${s.referanslar.join(", ")}` : "Referans yok";
    satirlar.push(`### ${s.id}`, refler, kod(`${s.prompt}\n\n${stil}`), "");
  }
  const kapaklar = (bolum.kapaklar ?? []).filter((k) => k.prompt);
  if (kapaklar.length) {
    satirlar.push("## Kapaklar", "", "Kapak görselleri metinsiz üretilir; yazı ve damga kurguda eklenir. Sol yarıyı sade bırak (yazı oraya gelecek).", "");
    for (const k of kapaklar) satirlar.push(`### ${k.gorsel} — "${k.metin}"`, "Referans olarak ekle: R01", kod(`${k.prompt}\n\n${stil}`), "");
  }
  satirlar.push("## Klipler", "", "Flow'da görselden-videoya, hızlı model, en kısa süre. Başlangıç karesi olarak belirtilen görseli kullan. Klibi sahne kimliğiyle kaydet (ör. `S014.mp4`) ve `klipler/` klasörüne koy.", "");
  for (const s of klipler) satirlar.push(`### ${s.id}`, `Başlangıç karesi: ${s.gorsel ?? s.id}.png`, kod(s.klip_prompt!), "");
  return satirlar.join("\n");
}
