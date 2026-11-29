# Türkçe deneme bölümü (Bozacı) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Motoru Türkçe, ses efektli ve daha yumuşak kameralı hale getirip ~3 dakikalık "60'larda İstanbul'da Bozacı" deneme bölümünün bütün içerik dosyalarını hazırlamak.

**Architecture:** Bölüm dili `sahneler.json`'daki `dil` alanından okunur; hizalama, YouTube paketi ve büyük harf dönüşümleri ona göre davranır. Ses efektleri bölüm düzeyinde tanımlanır (`efektler`), sahnelere bağlanır (`sesler`), `hazirla` bunları kare zamanlarına çevirir, `Bolum.tsx` çalar. Kamera yumuşatma: aynı görseli/hareketi paylaşan ardışık sahneler tek hareket grubu olur; farklı görseller arasında kısa çapraz geçiş.

**Tech Stack:** Remotion 4.0.547, TypeScript, zod 4, vitest; Python 3.12 + faster-whisper (uv, pytest); @fontsource (Türkçe glifli fontlar).

**Spec:** `docs/superpowers/specs/2026-11-29-turkce-deneme-bozaci-design.md`

## Global Constraints
- Sütçü bölümü (`dil` yok → `"en"`) aynı şekilde çalışmaya devam eder; mevcut 88 vitest + 10 pytest yeşil kalır.
- Uydurma tarihsel bilgi yok: senaryodaki her rakam/olay `arastirma.md`'de kaynaklı.
- Görsel promptlarında yazı istenmez; stil bloğu `{RENK_KURALI}` ile `npm run promptlar` üzerinden eklenir.
- Kırmızı `#C8372D` yalnız kahramanın imza eşyası ve vurgu.
- Ses efekti varsayılan seviyesi 0.35 (anlatımın altında), müzik 0.1.
- Hareket genliği: zoom `HAREKET_ORANI = 0.05`, pan `PAN_MESAFESI = 0.04`; çapraz geçiş `GECIS_KARE = 10`.
- Medya dosyaları git'e girmez.

## Review Focus
1. Türkçe `I/ı/İ/i` büyük-küçük dönüşümü: "İSTANBUL" ↔ "istanbul", "ILIK" ↔ "ılık" — hizalamada ve kapakta doğru olmalı.
2. Eksik ses efekti dosyası render'ı durdurmamalı, raporda listelenmeli.
3. Sahne sınırını aşan uzun efekt (`sure`) bölüm sonunu aşmamalı.
4. Hareket grubu yalnız görsel, hareket ve kadraj aynıysa birleşir; klip ve kart sahneleri asla gruplanmaz.
5. Çapraz geçiş chapter başında (kararma var) ve hareket grubu içinde uygulanmaz; ilk sahnede uygulanmaz.

---

### Task 1: Bölüm dili ve kısa bölüm esnekliği

**Files:**
- Modify: `video-motoru/src/sema.ts`, `src/promptlar.ts`, `src/paket.ts`, `src/Kapak.tsx`, `src/kartlar/Takvim.tsx`
- Create: `video-motoru/src/dil.ts`
- Test: `video-motoru/test/sema.test.ts`, `test/promptlar.test.ts`, `test/paket.test.ts`, `test/dil.test.ts`

**Interfaces:**
- Produces: `bolum.dil: "tr" | "en"` (zod default `"en"`); `buyukHarf(metin: string, dil: Dil): string` in `src/dil.ts`; `klipHedefi(chapterSayisi: number): { alt: number; ust: number }` in `src/promptlar.ts`.

- [ ] **Step 1: Write failing tests**
  - `dil.test.ts`: `buyukHarf("istanbul ılık", "tr") === "İSTANBUL ILIK"`; `buyukHarf("still", "en") === "STILL"`.
  - `sema.test.ts`: 4 chapter'lı bölüm geçerli; 0 ve 13 chapter geçersiz; `dil` verilmezse `"en"`.
  - `promptlar.test.ts`: `klipHedefi(12)` → `{alt: 8, ust: 12}`; `klipHedefi(4)` → `{alt: 2, ust: 4}`; 4 chapter'lı bölümde 3 klip varken UYARI yok.
  - `paket.test.ts`: `dil: "tr"` iken açıklamada `"Bu bölümde:"` ve `"Bölümler:"`, İngilizce etiket yok; `dil` yokken mevcut İngilizce çıktı aynen.
- [ ] **Step 2:** `npx vitest run` → yeni testler FAIL.
- [ ] **Step 3: Implement.** `chapters` `.min(1).max(12)`; sahne `chapter` max 12 kalır ama superRefine sahne chapter'ının `chapters` içinde olduğunu doğrular. `klipHedefi`: `alt = max(1, floor(8n/12))`, `ust = ceil(12n/12)`. `paket.ts` etiketleri `dil`'e göre (tr: "Bu bölümde:", "Bölümler:", soru satırı `aciklama.soru`'dan). `Kapak.tsx` ve `Takvim.tsx` `toUpperCase()` → `buyukHarf(…, dil)`; Kapak dil'i props'tan alır (`scripts/kapak.ts` geçirir).
- [ ] **Step 4:** `npx vitest run` → hepsi PASS; `npx tsc --noEmit -p .` temiz.
- [ ] **Step 5:** Commit `feat: bolum dili (tr/en) ve 1-12 chapter`.

### Task 2: Türkçe glifli fontlar

**Files:**
- Modify: `video-motoru/src/fontlar.ts`, `video-motoru/package.json`
- Create: `video-motoru/public/fonts/*-latin-ext.woff2` (fontsource'tan kopya; fontlar küçük ve lisanslı OFL, git'e girer — mevcut woff2'ler gibi)
- Test: `video-motoru/test/fontlar.test.ts`

Bulgu: mevcut üç woff2 dosyasında `ğ Ğ ş Ş İ` glifi yok (latin alt kümesi).

- [ ] **Step 1: Failing test** `fontlar.test.ts`: `fontlar.ts`'in dışa verdiği `FONT_DOSYALARI` listesinde her aile/ağırlık için bir `latin-ext` dosyası bulunur ve dosya `public/fonts/` altında diskte vardır. (Glif kapsamının asıl kontrolü Step 4'teki render.)
- [ ] **Step 2:** FAIL gör.
- [ ] **Step 3:** `npm i -D @fontsource/zilla-slab @fontsource/courier-prime`; `latin-ext` woff2'lerini `public/fonts/`'a kopyala; `fontlar.ts`'te `FONT_DOSYALARI` dışa ver ve her aile için latin + latin-ext dosyasını `unicodeRange` ile `loadFont` et.
- [ ] **Step 4:** PASS + `KartOnizleme` kompozisyonundan "Şişli'de İğneada" yazılı bir kart karesi render edip gözle kontrol (`npx remotion still`).
- [ ] **Step 5:** Commit `fix(fontlar): Turkce glifler icin latin-ext alt kumesi`.

### Task 3: Türkçe hizalama

**Files:**
- Modify: `video-motoru/hizalama/hizala.py`
- Test: `video-motoru/hizalama/test_hizala.py`

**Interfaces:**
- Produces: `normalize(kelime: str, dil: str = "en") -> str`; `transkript(wav: Path, dil: str = "en")`; `main` dil'i `sahneler.json`'dan okur (`bolum.get("dil", "en")`).

- [ ] **Step 1: Failing tests**
  - `normalize("İSTANBUL'da", "tr") == "istanbul'da"`; `normalize("ILIK", "tr") == "ılık"`; `normalize("Boozaaa!", "tr") == "boozaaa"`.
  - `normalize("1965", "tr") == "bin dokuz yüz altmış beş"`; `normalize("40", "tr") == "kırk"`.
  - `normalize("Hello", "en") == "hello"` (mevcut davranış).
  - `hizala(...)` Türkçe küçük örnekte: whisper kelimeleri "İstanbul'da", "1965" iken sahne metni "istanbul'da bin dokuz yüz altmış beş" olan sahneler eşleşir, uyarı yok.
- [ ] **Step 2:** `uv run pytest` → FAIL.
- [ ] **Step 3:** Türkçe küçültme: önce `İ→i`, `I→ı`, sonra `lower()`. Türkçe sayı → yazı 0–9999 (birler, onlar, "yüz", "bin"; "bir yüz"/"bir bin" denmez). `hizala` ve `_tokenlar` `dil` parametresini taşır. `transkript`: `dil == "en"` → `"small.en"`, değilse `"small"` + `language=dil`.
- [ ] **Step 4:** `uv run pytest` → hepsi PASS (eski 10 dahil).
- [ ] **Step 5:** Commit `feat(hizalama): Turkce dil destegi`.

### Task 4: Ses efektleri

**Files:**
- Modify: `video-motoru/src/sema.ts`, `src/bolumTipleri.ts`, `src/hazirla.ts`, `src/Bolum.tsx`, `src/promptlar.ts`
- Create: `video-motoru/src/efektler.ts`, `src/bilesenler/Efektler.tsx`
- Test: `video-motoru/test/efektler.test.ts`, `test/sema.test.ts`, `test/promptlar.test.ts`, `test/hazirla.test.ts`

**Interfaces:**
- Schema: bölüm `efektler?: { ad: string /* slug */; prompt: string; sure?: number }[]`; sahne `sesler?: { ad: string; gecikme?: number /* sn, ≥0 */; sure?: number /* sn */; seviye?: number /* 0–1 */ }[]`.
- Produces: `EFEKT_SEVIYESI = 0.35`, `EFEKT_SOLMA_KARE = 9` in `bolumTipleri.ts`; type `EfektOlayi = { src: string; ilk: number; sure: number; seviye: number; dongu: boolean }`; `efektOlaylari(sahneler: { id: string; ilk: number; sure: number; sesler?: SahneSesi[] }[], fps: number, toplamKare: number, dosyalar: Map<string, { src: string; saniye?: number }>): { olaylar: EfektOlayi[]; eksik: string[] }` in `src/efektler.ts`; `BolumProps.efektler?: EfektOlayi[]`.

- [ ] **Step 1: Failing tests** (`efektler.test.ts`)
  - Gecikme: sahne `ilk=300`, `gecikme=0.5`, fps 30 → olay `ilk=315`.
  - `sure` yokken olay süresi = dosya süresi (`saniye*fps`), dosya süresi bilinmiyorsa sahnenin kalan süresi.
  - `sure=12` sahne sınırını aşar → `sure=360`; dosya 4 sn ise `dongu=true`.
  - Bölüm sonunu aşan olay `toplamKare - ilk`'e kırpılır.
  - Dosyası olmayan ad `eksik` listesine girer, olay üretilmez.
  - `seviye` yoksa `EFEKT_SEVIYESI`.
  - `sema.test.ts`: sahnede `efektler`'de tanımsız bir `ad` → hata mesajı sahne id'sini ve adı içerir.
  - `promptlar.test.ts`: `## Ses efektleri` bölümü her efekti `### <ad>` başlığıyla, prompt'u kod bloğunda ve dosya yolunu (`ses/efekt/<ad>.mp3`) ile listeler; stil bloğu içermez.
  - `hazirla.test.ts`: örnek bölümde bir efekt tanımlı ama dosyası yok → rapor satırı `Eksik ses efektleri (1): <ad>`.
- [ ] **Step 2:** FAIL gör.
- [ ] **Step 3: Implement.** `hazirla` efekt dosyalarını `ses/efekt/<ad>.mp3|wav` olarak bulur, süresini `@remotion/renderer` `getAudioDurationInSeconds` ile okur (okunamazsa `undefined`), `efektOlaylari` ile props'a koyar, eksikleri rapora yazar. `Efektler.tsx`: her olay için `<Sequence from={ilk} durationInFrames={sure}><Audio src loop={dongu} volume={(f) => seviye * solma(f, sure)} /></Sequence>`; `solma` giriş/çıkışta `EFEKT_SOLMA_KARE` karelik doğrusal yükselme/alçalma. `Bolum.tsx` `<Efektler>` ekler. Shorts efekt çalmaz (deneme dışı; not olarak bırak).
- [ ] **Step 4:** `npx vitest run` + `tsc` → PASS.
- [ ] **Step 5:** Commit `feat: sahne ses efektleri`.

### Task 5: Yumuşak kamera

**Files:**
- Modify: `video-motoru/src/hareket.ts`, `src/bolumTipleri.ts`, `src/hazirla.ts`, `src/Bolum.tsx`, `src/bilesenler/SahneGorseli.tsx`
- Create: `video-motoru/src/gruplar.ts`
- Test: `video-motoru/test/gruplar.test.ts`, `test/hareket.test.ts`

**Interfaces:**
- Produces: `HAREKET_ORANI = 0.05`, `PAN_MESAFESI = 0.04`; `GECIS_KARE = 10` in `bolumTipleri.ts`; `BolumSahnesi` gains `grupOfset?: number; grupSure?: number; gecisli?: boolean`; `hareketGruplari(sahneler: BolumSahnesi[]): BolumSahnesi[]` and `gecisleriIsaretle(sahneler: BolumSahnesi[], chapterBaslari: number[]): BolumSahnesi[]` in `src/gruplar.ts`.

- [ ] **Step 1: Failing tests** (`gruplar.test.ts`)
  - Ardışık iki sahne aynı `src`, aynı `hareket`, aynı `kadraj`, ikisi de `tur: "gorsel"` → ikincisinin `grupOfset` = birincinin `sure`'si, ikisinin de `grupSure` = toplam.
  - Kadraj ya da hareket farklıysa gruplanmaz (`grupOfset` tanımsız).
  - Klip ya da kart sahneleri gruplanmaz.
  - `gecisleriIsaretle`: ilk sahne `gecisli=false`; chapter başı `false`; grup içi ikinci sahne `false`; farklı görselle başlayan normal sahne `true`.
  - `hareket.test.ts`: mevcut beklentiler yeni sabitlerle güncellenir (ör. tam zoom-in sonunda ölçek `1.05`).
- [ ] **Step 2:** FAIL gör.
- [ ] **Step 3: Implement.** `hazirla` sahneler listesini `hareketGruplari` sonra `gecisleriIsaretle`'den geçirir. `SahneGorseli` `ilerleme = (f + (grupOfset ?? 0)) / ((grupSure ?? sureKare) - 1)` kullanır (yeni props: `grupOfset`, `grupSure`). `BolumSahneleri`: bir sonraki sahne `gecisli` ise bu sahnenin `Sequence` süresi `+GECIS_KARE` uzatılır (son sahne hariç, bölüm sonunu aşmaz); `gecisli` sahne ilk `GECIS_KARE` karede opaklığı 0→1 yükselen bir `AbsoluteFill` içinde çizilir.
- [ ] **Step 4:** `npx vitest run` + `tsc` → PASS. Sütçü bölümünden 20 sn'lik bir aralığı `--onizleme` ile render edip gözle kontrol (aynı görselli ardışık sahnelerde sıçrama yok, geçişler yumuşak).
- [ ] **Step 5:** Commit `feat: hareket gruplari ve capraz gecis ile yumusak kamera`.

### Task 6: Bozacı içerik paketi

**Files:**
- Create: `bolumler/02-istanbul-bozaci-196x/arastirma.md`, `senaryo.md`, `sahneler.json`, `promptlar.md` (üretilmiş), `kanal/ses-testi-tr.md`

İçerik işidir; doğrulaması şema ve kurallardır.

- [ ] **Step 1:** Araştırma: boza ve bozacılık (gece satışı, kış mevsimi, nida, leblebi/tarçın, Vefa Bozacısı ve kuruluş yılı, 1960'lar İstanbul sokak dokusu). Her iddia kaynaklı; doğrulanamayan rakam "Senaryoda kullanılmayanlar"a. Kesin yıl ve semt kaynaklara göre seçilir, klasör adındaki `196x` buna göre düzeltilir.
- [ ] **Step 2:** Senaryo: ~380–420 kelime, 4 chapter, ikinci tekil şahıs/şimdiki zaman, kanca → hikâye → döngüsel son; sayılar yazıyla. ElevenLabs için okunacak tam metin bölümüyle.
- [ ] **Step 3:** `sahneler.json`: `dil: "tr"`, `kahraman` (çırak + kırmızı imza eşyası), ~45 sahne, 25–30 benzersiz görsel, 2–3 klip, 1–2 kart (yalnız kaynaklı bilgi), 6–10 efekt (`efektler` + sahne `sesler`), atmosfer ve hareketler.
- [ ] **Step 4:** `kanal/ses-testi-tr.md`: Türkçe ses seçimi için 2 kısa pasaj ve değerlendirme tablosu.
- [ ] **Step 5:** `npm run promptlar -- 02-…` → şema hatasız, UYARI yok; `promptlar.md`'de Referanslar, Görseller, Klipler, Ses efektleri bölümleri var, `{RENK_KURALI}` kalmamış.
- [ ] **Step 6:** Commit `feat(bolum-02): bozaci deneme bolumu icerigi`.

### Final
- [ ] Tüm vitest + pytest yeşil; whole-branch review (executing-plans'in son adımı).
- [ ] Görsel üretimi (kullanıcı kararı, 29 Kasım): Flow'da her görsel promptu için **3 çıktı** (x3) üretilir; Claude plana en uygun olanı (kompozisyon, kırmızı kuralı, karakter tutarlılığı, metinsizlik) seçip indirir.
- [ ] Kullanıcıya: ses testi, görsel/klip/efekt üretimi için talimat. Varlıklar gelince hizalama → önizleme → 1080p (ayrı oturum turu).
