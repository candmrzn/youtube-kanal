# İngilizce Meslek Hikâyeleri Kanalı — Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Kanal kitini (stil ve ses testleri), görseller + sesten video üreten yerel video motorunu ve pilot bölümün ("London Milkman, 1962") üretime hazır içerik paketini kurmak.

**Architecture:** Her bölüm `bolumler/<bolum-id>/` altında bir klasördür. Bölümün omurgası `sahneler.json` dosyasıdır. Python betiği (Whisper) sesi bu dosyaya hizalayıp `zamanlama.json` üretir. Remotion projesi (`video-motoru/`) ikisini okuyup 16:9 video, 9:16 Shorts ve kapakları render eder. Bir Node betiği aynı dosyalardan Flow prompt paketini ve YouTube paketini üretir. Kullanıcının işi: görselleri ve sesi ilgili klasöre koymak.

**Tech Stack:** Node 24, TypeScript, Remotion 4, zod, vitest · Python 3.12 (uv), faster-whisper, pydub/ffmpeg (imageio-ffmpeg), pytest.

**Spec:** `docs/2026-11-29-ingilizce-kanal-tasarim.md` (yürütücü bu planla birlikte okumalı)

## Global Constraints

- Tüm yollar proje kökü `/Users/can/Desktop/Youtube Kanal Stil/` altında. Klasör adları spec §9'daki gibi: `kanal/`, `video-motoru/`, `bolumler/<NN-slug>/{gorseller,klipler,ses,cikti}`.
- Dosya adları: görsel `S001.png` (3 haneli, `S` ile), klip `S014.mp4`, ses `ses/anlatim.mp3` **ya da** `ses/01.mp3, 02.mp3…`.
- Çıktı: 1920×1080, 30 fps; Shorts 1080×1920, 30 fps.
- Ortalama kesme ~3 sn; bölüm ~11–13 dk; anlatım ~150 kelime/dk, 1.650–1.950 kelime.
- Kırpma: görsel ≥2K ise yakın plan kırpması serbest (çıktı ≥1080p kalacak şekilde); ~1K ise en fazla **1,25×** ve uyarı.
- Bölüm başına klip: **8–12**.
- Palet (kart ve kapak kodunda sabit): arduvaz mavisi `#3E5468`, petrol yeşili `#2F6B6A`, krem `#EFE6D2`, kurşun grisi `#5B5F63`, koyu kontur `#2A211C`, **sinyal kırmızısı `#C8372D`** (yalnızca vurgu).
- Görsel promptlarında yazı istenmez; tüm metin (kart, kapak, Shorts etiketi) kodla eklenir.
- Fon müziği anlatımın ~20 dB altında.
- Yazı tipleri telifsiz ve ticari kullanıma açık: başlık için dar slab-serif (ör. "Roboto Slab Condensed" yoksa "Zilla Slab"), gövde için daktilo (ör. "Courier Prime"). `video-motoru/public/fonts/` altında.
- Git: proje kökünde `git init`; `.gitignore` medya dosyalarını (`*.png *.jpg *.mp3 *.mp4 *.wav`), `node_modules/`, `.venv/`, `cikti/` dışarıda bırakır.

## Review Focus

1. **Eksik görsel/klip** — `S0xx.png` yoksa render çökmez; gri yer tutucu + sahne kimliği gösterilir, eksikler listelenir (Task 2 testi).
2. **Sesin metinden sapması** — Minimax bir kelimeyi atlar, Whisper "four" yerine "4" yazar ya da "£" sembolü olur. Hizalama yine monoton artan sahne zamanları üretir; eşleşmeyen sahneler komşulardan interpolasyonla doldurulur (Task 3 testi).
3. **Çok parçalı ses** — `01.mp3`, `02.mp3` sırayla, aralarında 0,4 sn sessizlikle birleşir; `anlatim.mp3` ile parçalar aynı anda varsa hata verilir (Task 3 testi).
4. **Düşük çözünürlüklü görsel** — 1K görselde 1,25× üstü kırpma istenirse kırpma 1,25×'e indirilir ve uyarı yazılır (Task 4 testi).
5. **Yeniden kullanılan görsel** — birden fazla sahne aynı `gorsel` kimliğini farklı kadrajla kullanır; prompt paketinde o görsel bir kez listelenir (Task 6 testi).

---

## Arayüz: `sahneler.json` şeması (tüm görevler bunu kullanır)

```ts
// video-motoru/src/sema.ts
type Hareket = "zoom-in" | "zoom-out" | "pan-sol" | "pan-sag" | "pan-yukari" | "pan-asagi" | "sabit";
type Atmosfer = "ampul" | "toz" | "buhar" | "yagmur" | "sis" | "gren";
type Kadraj = { x: number; y: number; zoom: number }; // x,y: 0–1 merkez; zoom ≥1
type KartTuru = "takvim" | "zaman-cizgisi" | "ucret" | "cubuk" | "saat" | "rota" | "liste";
type Kart = { tur: KartTuru; veri: Record<string, unknown> };
type Sahne = {
  id: string;              // "S001"
  chapter: number;         // 1–12
  anlatim: string;         // bu sahnede okunan cümle(ler), senaryodaki metnin birebir parçası
  gorsel?: string;         // görsel kimliği (varsayılan = id); başka sahnenin görselini yeniden kullanmak için
  prompt?: string;         // yeni görsel tanımlıyorsa zorunlu (stil bloğu HARİÇ)
  referanslar?: string[];  // ["R01","R03"]
  kadraj?: Kadraj;         // varsayılan {x:.5,y:.5,zoom:1}
  hareket?: Hareket;       // varsayılan "zoom-in"
  atmosfer?: Atmosfer[];
  klip_prompt?: string;    // varsa klipler/<id>.mp4 beklenir
  kart?: Kart;             // varsa görsel yerine bilgi kartı gösterilir
};
type Bolum = {
  bolum: string;           // "01-london-milkman-1962"
  baslik: string;          // "What If You Were a Milkman in 1960s London?"
  damga: string;           // "1962 · LONDON"
  chapters: { no: number; baslik: string }[];  // 12 adet
  referanslar: { id: string; ad: string; prompt: string }[];
  sahneler: Sahne[];
  shorts?: { ad: string; etiket: string; ilk: string; son: string }[]; // sahne id aralığı
  kapaklar?: { metin: string; vurgu: string; gorsel: string }[];       // 2 adet
};
```

```json
// bolumler/<bolum>/zamanlama.json (Task 3 üretir)
{ "sure": 712.4, "sahneler": [ { "id": "S001", "baslangic": 0.0, "bitis": 3.1 } ], "uyarilar": [] }
```

---

### Task 1: Kanal kiti — Aşama 0 testleri

**Files:**
- Create: `kanal/stil-blogu.txt` (spec §7.2 bloğu, aynen)
- Create: `kanal/stil-testi.md`
- Create: `kanal/ses-testi.md`, `kanal/ses-ayarlari.md`
- Create: `kanal/konu-listesi.md` (spec §6 tablosu)
- Create: `kanal/kanal-adi.md` (spec §11 önerileri + her birinin müsaitlik notu için boş alan)
- Create: `.gitignore`, `git init`

**Interfaces:**
- Produces: `kanal/stil-blogu.txt` — Task 6 prompt paketine aynen eklenir. Kullanıcı stil seçince bu dosya güncellenir.

- [ ] **Step 1:** `git init` ve Global Constraints'teki `.gitignore`.
- [ ] **Step 2: `kanal/stil-testi.md` yaz.** 3 stil varyantı × aynı 3 sahne = 9 prompt. Varyant A: spec §7.2 bloğu. Varyant B: aynı palet, daha temiz düz vektör (gren yok, ince kontur). Varyant C: gouache/boya dokulu, daha sıcak ışık, aynı "kırmızı iplik" kuralı. Sahneler: (1) 1962 Londra, şafak öncesi teraslı sokakta milk float yanında kahraman (kırmızı atkı); (2) yakın plan: eldivenli el kapı eşiğine iki şişe bırakıyor, şişenin yanında katlanmış not; (3) 1951 Chicago bowling salonu, pinlerin arkasındaki çukurda oturan genç (kırmızı kep). Her varyantın başında Flow'da ayarlanacaklar: en-boy oranı 16:9, en yüksek kalite/çözünürlük. Sonda kullanıcının dolduracağı ölçüm tablosu: varyant, beğeni notu, indirilen çözünürlük (px), görsel başına kredi, ve bir klip denemesi (sahne 2 için motion prompt) + klip başına kredi.
- [ ] **Step 3: `kanal/ses-testi.md` yaz.** ~75 kelimelik iki pasaj (biri 1962 Londra, biri 1958 Route 66 kamyoncu), spec §5.1 kurallarıyla, duraklama işaretiyle (`<#0.6#>`). Minimax'ta denenecek ses tarifi (sakin, sıcak, orta-pes, nötr/orta Atlantik aksan), hız 1.0 ve 0.95 denemesi. Kullanıcının seçimini yazacağı alanlar.
- [ ] **Step 4: `kanal/ses-ayarlari.md`** — boş şablon: ses adı/ID, hız, ton, duraklama değeri, Minimax'ın tek seferde kabul ettiği azami karakter sayısı (kullanıcı doldurur).
- [ ] **Step 5: Doğrula.** `kanal/stil-testi.md` içinde 9 prompt + 1 motion prompt olduğunu ve hiçbir promptun yazı/tabela istemediğini oku. `ses-testi.md` pasajlarının 65–85 kelime olduğunu `wc -w` ile kontrol et.
- [ ] **Step 6: Commit** `git add kanal .gitignore && git commit -m "kanal: asama 0 stil ve ses test kiti"`
- [ ] **Step 7: Kullanıcıya teslim.** Stil testini ve ses testini yapmasını iste. Bu beklerken Task 2–5 sürer. Sonuçlar gelince `stil-blogu.txt`, `ses-ayarlari.md` ve Global Constraints'teki kırpma sınırı güncellenir.

---

### Task 2: Video motoru iskeleti, şema ve varlık çözümleme

**Files:**
- Create: `video-motoru/` (Remotion 4 TypeScript şablonu: `npx create-video@latest --blank`)
- Create: `video-motoru/src/sema.ts` (yukarıdaki tipler + zod şemaları)
- Create: `video-motoru/src/varliklar.ts`
- Test: `video-motoru/test/sema.test.ts`, `video-motoru/test/varliklar.test.ts`
- Create: `video-motoru/test/ornek-bolum/` (3 sahnelik örnek `sahneler.json`, 1 küçük png)

**Interfaces:**
- Produces: `bolumSemasi: z.ZodType<Bolum>`, `bolumOku(klasor: string): Bolum` (zod ile doğrular, hata mesajında sahne id'si geçer)
- Produces: `varlikCoz(bolum: Bolum, klasor: string): { sahneId: string; tur: "gorsel" | "klip" | "kart" | "eksik"; yol?: string }[]`, `eksikler(...): string[]`

- [ ] **Step 1: Testleri yaz.**
  - `sema.test.ts`: geçerli örnek doğrulanır; `prompt` olmayan ve `gorsel` alanı da olmayan sahne → hata, mesaj `"S002"` içerir; `kadraj.zoom < 1` → hata; `chapters` 12'den farklı → hata.
  - `varliklar.test.ts`: `klip_prompt` var ve `klipler/S002.mp4` var → `"klip"`; klip yoksa görsele düşer; `kart` varsa `"kart"`; görsel yoksa `"eksik"` ve `eksikler()` `["S003"]` döner; `gorsel: "S001"` olan sahne `gorseller/S001.png` yolunu alır. Hem `.png` hem `.jpg` kabul edilir.
- [ ] **Step 2:** `cd video-motoru && npx vitest run` → FAIL.
- [ ] **Step 3:** `sema.ts` ve `varliklar.ts`'i uygula.
- [ ] **Step 4:** `npx vitest run` → PASS.
- [ ] **Step 5: Commit** `feat(motor): sema ve varlik cozumleme`

---

### Task 3: Ses hizalama (Python)

**Files:**
- Create: `video-motoru/hizalama/pyproject.toml` (uv; faster-whisper, imageio-ffmpeg, pytest)
- Create: `video-motoru/hizalama/hizala.py`
- Test: `video-motoru/hizalama/test_hizala.py`

**Interfaces:**
- Consumes: `sahneler.json` (yalnızca `sahneler[].id`, `sahneler[].anlatim`)
- Produces: CLI `uv run python hizala.py <bolum-klasoru>` → `zamanlama.json` (şema yukarıda) + `altyazi.srt` + `ses/_birlesik.wav`
- Produces (test edilen saf fonksiyonlar):
  - `ses_dosyalari(ses_klasoru: Path) -> list[Path]`
  - `normalize(kelime: str) -> str` — küçük harf, noktalama ve `£$` atılır, 0–100 arası rakamlar İngilizce kelimeye çevrilir ("4" → "four"), "4:10" → ["four","ten"]
  - `hizala(sahneler: list[tuple[str,str]], kelimeler: list[tuple[str,float,float]], sure: float) -> list[dict]`

`hizala` algoritması: senaryo kelimelerini sahne sınırlarıyla düzleştir; transkript kelimeleriyle `difflib.SequenceMatcher(autojunk=False)` eşleşme bloklarını al; her sahnenin başlangıcı = ilk eşleşen kelimesinin başlangıç zamanı. Hiç eşleşmeyen sahneler, komşu eşleşen sahneler arasında kelime sayısına orantılı interpolasyonla doldurulur. Zamanlar monoton artmazsa düzeltilir ve `uyarilar`a yazılır. `bitis` = sonraki sahnenin `baslangic`'ı; son sahne = `sure`. İlk sahne her zaman 0'dan başlar.

- [ ] **Step 1: Testleri yaz.**
  - `test_tek_dosya` / `test_parcali`: `anlatim.mp3` → `[anlatim.mp3]`; `02.mp3, 01.mp3` → sıralı; ikisi birlikte → `ValueError`; boş → `FileNotFoundError`.
  - `test_normalize`: `"£4"` → `"four"`; `"Hackney,"` → `"hackney"`; `"4:10"` → `"four ten"`.
  - `test_hizala_tam`: 3 sahne, transkript birebir → başlangıçlar ilk kelimelerin zamanı, `bitis[i] == baslangic[i+1]`.
  - `test_hizala_eksik_sahne`: 2. sahnenin kelimeleri transkriptte yok → 2. sahnenin başlangıcı 1 ile 3 arasında, kelime oranına göre, `uyarilar` boş değil.
  - `test_hizala_rakam`: senaryo "four ten", transkript "4:10" (normalize edilmiş) → eşleşir.
  - `test_monoton`: çıktıda tüm `baslangic` artan sırada.
- [ ] **Step 2:** `uv run pytest` → FAIL.
- [ ] **Step 3:** Fonksiyonları ve CLI'yi uygula. Parçalar 0,4 sn sessizlikle birleştirilir (ffmpeg concat). Whisper: `faster-whisper`, model `small.en`, `compute_type="int8"`, `word_timestamps=True` (8 GB RAM için). SRT, sahne başına bir altyazı satırı (uzun sahneler 2 satıra kırılır, satır ≤42 karakter).
- [ ] **Step 4:** `uv run pytest` → PASS.
- [ ] **Step 5: Gerçek ses denemesi.** `kanal/ses-testi.md`'deki pasajın macOS `say -v Daniel -o test.aiff` ile üretilmiş sesiyle iki sahnelik örnek bölümde CLI'yi çalıştır. `zamanlama.json` iki sahne ve `uyarilar: []` içermeli.
- [ ] **Step 6: Commit** `feat(hizalama): whisper ile sahne zamanlama ve srt`

---

### Task 4: Hareket, kadraj ve atmosfer

**Files:**
- Create: `video-motoru/src/hareket.ts`, `video-motoru/src/bilesenler/SahneGorseli.tsx`, `video-motoru/src/bilesenler/Atmosfer.tsx`, `video-motoru/src/bilesenler/YerTutucu.tsx`
- Test: `video-motoru/test/hareket.test.ts`

**Interfaces:**
- Consumes: `Sahne`, `varlikCoz` (Task 2)
- Produces: `donusum(hareket: Hareket, ilerleme: number, kadraj: Kadraj): { olcek: number; x: number; y: number }` — ilerleme 0–1
- Produces: `guvenliKadraj(kadraj: Kadraj, gorselGenislik: number): { kadraj: Kadraj; uyari?: string }`
- Produces: `<SahneGorseli sahne yol tur sureKare />` (görsel, klip veya yer tutucu + atmosfer katmanları)

Değerler: zoom-in kadraj ölçeğinden ×1.00 → ×1.08; zoom-out tersi; pan hareketleri görüntü genişliğinin %6'sı kadar kayar ve ölçek ×1.08 sabit (kenar görünmesin diye). Yumuşatma `Easing.inOut(Easing.sin)`. `guvenliKadraj`: görsel genişliği < 2560 px ise `zoom` en fazla 1.25 (fazlası kırpılır ve uyarı döner); ≥2560 ise en fazla `gorselGenislik/1920`.

- [ ] **Step 1: Testleri yaz.** `donusum("zoom-in",0,{.5,.5,1}).olcek==1`, `(…,1).olcek≈1.08`; `pan-sag` 0→1 arası `x` artar, ölçek her an ≥1.08; `kadraj.zoom=1.5` ile zoom-in son ölçek ≈ 1.62; `guvenliKadraj({zoom:1.6},1376)` → zoom 1.25 + uyarı; `guvenliKadraj({zoom:1.6},2752)` → 1.43 + uyarı; `({zoom:1.2},2752)` → değişmez, uyarı yok. Kadraj kenar taşmasın: `x,y` ölçeğe göre sınırlanır (zoom 1.25, x=0 → x=0.4).
- [ ] **Step 2:** `npx vitest run test/hareket.test.ts` → FAIL.
- [ ] **Step 3:** Uygula. Atmosfer katmanları saf CSS/SVG: `ampul` (merkez sıcak ışığın 0.92–1.0 opaklık titremesi), `toz` (yavaş süzülen 30 nokta, sabit seed), `buhar`, `yagmur`, `sis` (yatay kayan bulanık gradyan), `gren` (her karede SVG feTurbulence seed değişimi, %6 opaklık; tüm sahnelerde varsayılan açık). Klip varsa `<OffthreadVideo>` sessiz, sahne süresinden kısaysa son karede donar.
- [ ] **Step 4:** `npx vitest run` → PASS. `npx remotion still` ile örnek bölümün S001'ini 15. karede render et, görsel kontrol.
- [ ] **Step 4b (koşullu): Büyütme.** Aşama 0 ölçümü görsellerin < 2560 px geldiğini gösterirse, `video-motoru/scripts/buyut.ts` ekle: `gorseller/` içinde genişliği < 2560 olan ve en az bir sahnede `zoom > 1` ile kullanılan görselleri 2× büyütüp `gorseller/_2x/` altına yazar. `varlikCoz` varsa `_2x` sürümünü tercih eder. Yöntem builder'a bırakılmıştır (spec §8.1); M1 8 GB'ta 130 görsel için ~30 dk'yı geçmemeli. Aşama 0 sonucu ≥2560 ise bu adım atlanır.
- Parallax (spec §8.2) bu planda **ertelendi**: pilot Ken Burns + atmosferle çıkar, sonra ihtiyaç görülürse eklenir.
- [ ] **Step 5: Commit** `feat(motor): ken burns, kadraj ve atmosfer`

---

### Task 5: Bilgi kartları

**Files:**
- Create: `video-motoru/src/kartlar/{Takvim,ZamanCizgisi,Ucret,Cubuk,Saat,Rota,Liste}.tsx`, `video-motoru/src/kartlar/index.tsx`, `video-motoru/src/kartlar/semalar.ts`, `video-motoru/src/tema.ts`
- Create: `video-motoru/public/fonts/` (Global Constraints'teki fontlar)
- Test: `video-motoru/test/kartlar.test.ts`

**Interfaces:**
- Produces: `kartVeriSemalari: Record<KartTuru, ZodSchema>`, `<Kart kart sureKare />`, `tema` (palet sabitleri)

Veri şemaları:
- `takvim {ay: string; yil: number; gun?: number}`
- `zaman-cizgisi {bas: string; son: string; etiket?: string}`
- `ucret {tutar: string; donem: string; bugun: string; aciklama: string}` — ör. `{"tutar":"£9 10s","donem":"per week","bugun":"≈ £190 today","aciklama":"Milkman's wage, 1962"}`
- `cubuk {birim: string; ogeler: {ad: string; deger: number; vurgu?: boolean}[]}`
- `saat {bas: string; son: string; etiket: string}`
- `rota {duraklar: string[]}`
- `liste {baslik: string; ogeler: string[]}`

Görünüm: koyu arduvaz zemin üstünde krem fiş; başlık daktilo yazısıyla harf harf (saniyede ~20 harf); rakamlar damga basma efektiyle (ölçek 1.3→1, opaklık); çubuk ve zaman çizgisi soldan dolar; vurgu öğesi sinyal kırmızısı.

- [ ] **Step 1: Testleri yaz.** Her tür için geçerli örnek doğrulanır; `ucret` eksik `bugun` → hata (spec §5.4: önemli rakamlar bugünkü karşılıkla); bilinmeyen `tur` → hata.
- [ ] **Step 2:** FAIL → **Step 3:** uygula → **Step 4:** PASS. Her kart türü için `npx remotion still` ile 1 sn ve 3 sn'de birer kare render et ve göz kontrolü yap (yazı taşmıyor, kırmızı yalnızca vurguda).
- [ ] **Step 5: Commit** `feat(motor): animasyonlu bilgi kartlari`

---

### Task 6: Bölüm kompozisyonu, render, prompt paketi ve YouTube paketi

**Files:**
- Create: `video-motoru/src/Bolum.tsx`, `video-motoru/src/Root.tsx` (kompozisyon kaydı)
- Create: `video-motoru/scripts/hazirla.ts` (bölüm klasörünü `public/bolum/<id>` altına sembolik bağla, zamanlama + sahneleri `props.json`'a yaz)
- Create: `video-motoru/scripts/promptlar.ts`, `video-motoru/scripts/paket.ts`
- Modify: `video-motoru/package.json` (scriptler)
- Test: `video-motoru/test/promptlar.test.ts`, `video-motoru/test/paket.test.ts`, `video-motoru/test/kareler.test.ts`

**Interfaces:**
- Consumes: Task 2–5'in tüm dışa aktarımları, `zamanlama.json`, `kanal/stil-blogu.txt`
- Produces: `sahneKareleri(zamanlama, fps): {id; ilk; sure}[]` (kareye yuvarlanmış, boşluksuz, toplam = ses süresi)
- Produces: `promptPaketi(bolum: Bolum, stilBlogu: string): string` (markdown)
- Produces: `youtubePaketi(bolum: Bolum, zamanlama): { baslik; aciklama; etiketler: string[]; chapters: string }`
- npm scriptleri: `npm run promptlar -- <bolum>`, `npm run render -- <bolum>`, `npm run onizleme -- <bolum>` (540p, hızlı), `npm run paket -- <bolum>`

`promptPaketi` biçimi: önce "Referanslar" (R01…), sonra benzersiz görseller sahne sırasıyla; her madde `### S014` + kullanılacak referans listesi + prompt + stil bloğu tek kod bloğunda (kopyala-yapıştır için). Ardından "Klipler" bölümü (klip_prompt'lu sahneler). Sonda sayılar: benzersiz görsel, klip, referans.

`youtubePaketi`: chapters satırları `0:00 Başlık` biçiminde, her chapter'ın ilk sahnesinin başlangıcından; ilk satır mutlaka `0:00`. Açıklama şablonu spec §5.7 ve Dünün Birinde analizindeki yapı: 1. paragraf açılış sahnesi + soru, 2. paragraf karakterler, "In this episode:" listesi (chapter adları), yorum sorusu, chapters.

- [ ] **Step 1: Testleri yaz.**
  - `kareler.test.ts`: 3 sahne (0–3.1, 3.1–7.0, 7.0–9.95) @30fps → `ilk` [0,93,210], toplam kare 299 (`Math.round(9.95*30)`), boşluk yok.
  - `promptlar.test.ts`: S003 `gorsel:"S001"` ile yeniden kullanıyor → pakette `### S001` bir kez, `### S003` yok; her görsel bloğu stil bloğu metnini içerir; klip sayısı 8–12 dışında ise paketin başında uyarı satırı.
  - `paket.test.ts`: chapters ilk satırı `0:00 …`; 12 satır; zaman biçimi `m:ss` / `h:mm:ss`.
- [ ] **Step 2:** FAIL → **Step 3:** uygula. `Bolum.tsx`: her sahne `<Sequence from={ilk} durationInFrames={sure}>` içinde `SahneGorseli` veya `Kart`; ses `public/bolum/<id>/ses/_birlesik.wav`; varsa `kanal/muzik/<dosya>` −20 dB'de döngü. Kesme varsayılan sert; chapter başlarında 8 kare kararma geçişi. Render sonunda eksik varlık ve kırpma uyarıları `cikti/rapor.txt`'ye yazılır.
- [ ] **Step 4:** PASS. Ardından örnek bölümle (Task 3'teki `say` sesi + 3 test görseli) `npm run render` çalıştır: `cikti/video.mp4` oluşur, `ffprobe` 1920×1080 ve süresi ses süresine ±0,1 sn eşit.
- [ ] **Step 5: Commit** `feat(motor): bolum render, prompt ve youtube paketi`

---

### Task 7: Shorts ve kapaklar

**Files:**
- Create: `video-motoru/src/Short.tsx`, `video-motoru/src/Kapak.tsx`
- Modify: `video-motoru/src/Root.tsx`, `video-motoru/package.json` (`npm run shorts -- <bolum>`, `npm run kapak -- <bolum>`)
- Test: `video-motoru/test/short.test.ts`

**Interfaces:**
- Consumes: `Bolum.shorts`, `Bolum.kapaklar`, `sahneKareleri`, `SahneGorseli`
- Produces: `shortAraligi(bolum, zamanlama, short): { ilkKare; sureKare }` — 30–55 sn dışında ise hata

Short: 1080×1920; her 16:9 görsel dikey çerçevede merkezden kırpılır (kadraj `x` korunur); sol üstte arşiv fişi biçiminde etiket (`short.etiket`); sesi ana birleşik sesten ilgili aralık. Kapak: 1280×720 PNG; Flow görseli tam ekran, sol yarıda krem dar slab-serif metin (2–4 kelime), `vurgu` kelimesi `#C8372D`, sağ üstte damga (`bolum.damga`) eğik ve hafif aşınmış; her bolum için 2 varyant.

- [ ] **Step 1: Test:** 25 sn'lik aralık → hata; 40 sn → doğru kare aralığı; `ilk` sahnesi bulunamazsa hata mesajında id.
- [ ] **Step 2:** FAIL → **Step 3:** uygula → **Step 4:** PASS + örnek bölümle 1 short ve 2 kapak render et; `ffprobe` 1080×1920; kapak PNG 1280×720.
- [ ] **Step 5: Commit** `feat(motor): shorts ve kapak`

---

### Task 8: Bölüm şablonları ve üretim kontrol listesi

**Files:**
- Create: `kanal/sablonlar/arastirma.md`, `kanal/sablonlar/senaryo.md`, `kanal/sablonlar/sahneler.json`
- Create: `kanal/bolum-kontrol-listesi.md`
- Create: `CLAUDE.md` (proje kökü: klasör yapısı, komutlar, spec ve kontrol listesine işaret, "uydurma bilgi yok" kuralı)

**Interfaces:**
- Consumes: tüm npm/uv komutları (Task 3, 6, 7)

İçerik:
- `arastirma.md`: Yer/yıl, gerçekler tablosu (iddia · değer · kaynak URL · bugünkü karşılık + hesaplama yöntemi), dönem nesneleri, ritüeller/çırak şakaları, gerçek olaylar, görsel referans notları (araç modelleri, üniformalar).
- `senaryo.md`: 12 chapter başlığı, kanca türü (§5.3), okunacak metin, kelime sayacı hedefi 1.650–1.950.
- Kontrol listesi: araştırma → senaryo kurallarına göre öz-denetim (spec §5.1 maddeleri tek tek) → `sahneler.json` → `npm run promptlar` → kullanıcı teslimi → `uv run python hizala.py` → `npm run onizleme` → `npm run render` → `shorts` → `kapak` → `paket` → son kontrol (rakamlar `arastirma.md` ile eşleşiyor mu).

- [ ] **Step 1:** Dosyaları yaz.
- [ ] **Step 2: Doğrula:** `kanal/sablonlar/sahneler.json` `bolumOku` ile geçerli (şablon 12 chapter + 1 örnek sahne içerir); kontrol listesindeki her komut gerçekten çalışıyor (örnek bölümde bir kez uçtan uca).
- [ ] **Step 3: Commit** `docs: bolum sablonlari ve kontrol listesi`

---

### Task 9: Pilot içerik — "What If You Were a Milkman in 1960s London?"

**Files:**
- Create: `bolumler/01-london-milkman-1962/{arastirma.md, senaryo.md, sahneler.json, promptlar.md}`
- Create: boş klasörler `gorseller/ klipler/ ses/ cikti/` (`.gitkeep`)

**Interfaces:**
- Consumes: Task 1 kilitlenmiş `stil-blogu.txt` (kullanıcı seçimi gelmediyse varyant A ile ilerle ve `promptlar.md` başına "stil seçimi bekleniyor" notu koy), Task 6 `npm run promptlar`, Task 8 şablonları.

- [ ] **Step 1: Araştırma.** Web üzerinden: 1962 Londra sütçü ücreti, iş saatleri, milk float modelleri (ör. Morrison-Electricar, Wales & Edwards), şişe fiyatı, cuma tahsilatı ve hesap defteri usulü, kapı notu geleneği, kuş (mavi baştankara) şişe kapağı delme olayı, kış 1962–63 "Big Freeze", süpermarketlerin yükselişi. Her rakam kaynak URL'siyle; bugünkü karşılık Bank of England enflasyon hesaplayıcısıyla. Doğrulanamayan iddia senaryoya girmez.
- [ ] **Step 2: Senaryo.** Spec §5.1–5.7: kanca türü 1 (today vs back then), 20. saniyede "March 1962. Hackney, East London…", 12 chapter (adlar diyalog alıntısı), 4–6 yan karakter, 4–6 bilgi kartı noktası, döngüsel son + CTA. 1.650–1.950 kelime (`wc -w`).
- [ ] **Step 3: Öz-denetim.** Spec §5.1 maddelerini tek tek kontrol et; senaryodaki her rakamın `arastirma.md`'de kaynağı olduğunu doğrula. FreeLLMAPI ile ikinci görüş alınabilir (yalnızca senaryo metni gönderilir).
- [ ] **Step 4: `sahneler.json`.** ~240 sahne, ~130 benzersiz görsel, 8–12 `klip_prompt`, 4–6 `kart`, kahraman ve 3–5 yan karakter + 2 mekân için `referanslar`, 2 short, 2 kapak. `bolumOku` ile doğrula.
- [ ] **Step 5:** `npm run promptlar -- 01-london-milkman-1962` → `promptlar.md`. Sayıları kontrol et.
- [ ] **Step 6: Okunacak metin.** `senaryo.md`'nin sonunda Minimax'a yapıştırılacak düz metin bölümü: başlıksız, chapter sınırlarında `<#1.0#>`, paragraf içi duraklamalar `<#0.6#>`; metin `ses-ayarlari.md`'deki karakter sınırını aşıyorsa chapter sınırlarında `01`, `02`… parçalarına bölünmüş halde.
- [ ] **Step 7: Commit** `icerik: pilot bolum london milkman 1962`
- [ ] **Step 8: Kullanıcıya teslim:** `promptlar.md` (görseller + klipler) ve okunacak metin. Varlıklar gelince Task 8 kontrol listesinin render kısmı uygulanır (bu planın dışında, ayrı bir oturum adımı).
