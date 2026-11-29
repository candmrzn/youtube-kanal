import type { Bolum } from "./sema";

export const KLIP_ALT = 8;
export const KLIP_UST = 12;

/** Klip hedefi 12 chapter'lık bölüm için 8–12; daha kısa bölümlerde chapter sayısıyla ölçeklenir. */
export function klipHedefi(chapterSayisi: number): { alt: number; ust: number } {
  return { alt: Math.max(1, Math.floor((KLIP_ALT * chapterSayisi) / 12)), ust: Math.ceil((KLIP_UST * chapterSayisi) / 12) };
}

const kod = (metin: string) => "```\n" + metin.trim() + "\n```";

export const RENK_YER_TUTUCU = "{RENK_KURALI}";
const YASAK = "(no red clothing, accessories, shoes, linings, crates, vehicles, bicycles, signs or props)";

/** Stil bloğundaki {RENK_KURALI} yer tutucusunu kahramanın sahnede olup olmamasına göre doldurur. */
export function renkKurali(bolum: Bolum, kahramanVar: boolean): string {
  const k = bolum.kahraman;
  if (!k) throw new Error(`${bolum.bolum}: stil bloğunda ${RENK_YER_TUTUCU} var ama sahneler.json'da "kahraman" tanımı yok`);
  if (kahramanVar)
    return `Strict color rule: signal red appears ONLY on ${k.tanim}'s ${k.esya}; nothing else in the image is red ${YASAK}.`;
  const ad = k.tanim.charAt(0).toUpperCase() + k.tanim.slice(1);
  return `Strict color rule: there is NO red anywhere in this image ${YASAK}. ${ad} is NOT in this image.`;
}

export function promptPaketi(bolum: Bolum, stilBlogu: string): string {
  const ham = stilBlogu.trim();
  const yerTutuculu = ham.includes(RENK_YER_TUTUCU);
  const stil = (kahramanVar: boolean) => (yerTutuculu ? ham.replace(RENK_YER_TUTUCU, renkKurali(bolum, kahramanVar)) : ham);
  const kahramanRef = bolum.kahraman?.referans ?? "R01";
  const sahnedeKahraman = (refler: string[] | undefined, prompt: string) =>
    (refler ?? []).includes(kahramanRef) || (!!bolum.kahraman && prompt.toLowerCase().includes(bolum.kahraman.tanim.replace(/^the /i, "").toLowerCase()));
  const gorseller = bolum.sahneler.filter((s) => !s.kart && s.prompt && (!s.gorsel || s.gorsel === s.id));
  const klipler = bolum.sahneler.filter((s) => s.klip_prompt && !s.kart);
  const satirlar: string[] = [`# Prompt paketi — ${bolum.baslik}`, ""];
  const hedef = klipHedefi(bolum.chapters.length);
  if (klipler.length < hedef.alt || klipler.length > hedef.ust)
    satirlar.push(`> UYARI: klip sayısı ${klipler.length} (hedef ${hedef.alt}–${hedef.ust}).`, "");
  satirlar.push(`Sayılar: ${gorseller.length} benzersiz görsel, ${klipler.length} klip, ${bolum.referanslar.length} referans`, "");
  satirlar.push(
    "Flow ayarları: 16:9, en yüksek çözünürlük. Dosyayı başlıktaki kimlikle kaydet (ör. `S014.png`) ve `gorseller/` klasörüne koy. Referans görselleri `gorseller/` içine `R01.png` gibi kaydet.",
    "",
    "## Referanslar",
    "",
  );
  for (const r of bolum.referanslar) satirlar.push(`### ${r.id} — ${r.ad}`, kod(`${r.prompt}\n\n${stil(r.id === kahramanRef)}`), "");
  satirlar.push("## Görseller", "");
  for (const s of gorseller) {
    const refler = s.referanslar?.length ? `Referans olarak ekle: ${s.referanslar.join(", ")}` : "Referans yok";
    satirlar.push(`### ${s.id}`, refler, kod(`${s.prompt}\n\n${stil(sahnedeKahraman(s.referanslar, s.prompt!))}`), "");
  }
  const kapaklar = (bolum.kapaklar ?? []).filter((k) => k.prompt);
  if (kapaklar.length) {
    satirlar.push("## Kapaklar", "", "Kapak görselleri metinsiz üretilir; yazı ve damga kurguda eklenir. Sol yarıyı sade bırak (yazı oraya gelecek).", "");
    for (const k of kapaklar) satirlar.push(`### ${k.gorsel} — "${k.metin}"`, `Referans olarak ekle: ${kahramanRef}`, kod(`${k.prompt}\n\n${stil(true)}`), "");
  }
  satirlar.push("## Klipler", "", "Flow'da görselden-videoya, hızlı model, en kısa süre. Başlangıç karesi olarak belirtilen görseli kullan. Klibi sahne kimliğiyle kaydet (ör. `S014.mp4`) ve `klipler/` klasörüne koy.", "");
  for (const s of klipler) satirlar.push(`### ${s.id}`, `Başlangıç karesi: ${s.gorsel ?? s.id}.png`, kod(s.klip_prompt!), "");
  const efektler = bolum.efektler ?? [];
  if (efektler.length) {
    satirlar.push("## Ses efektleri", "", "ElevenLabs Sound Effects ile üret. Dosyayı başlıktaki adla `ses/efekt/` klasörüne kaydet (ör. `ses/efekt/ruzgar.mp3`).", "");
    for (const e of efektler)
      satirlar.push(`### ${e.ad}`, `Dosya: \`ses/efekt/${e.ad}.mp3\`${e.sure ? ` · süre: ${e.sure} sn` : ""}`, kod(e.prompt), "");
  }
  return satirlar.join("\n");
}
