# Bölüm üretim kontrol listesi

Bölüm klasörü: `bolumler/NN-slug/` (şablonlar: `kanal/sablonlar/`).

## 1. Hazırlık (Claude)
- [ ] `arastirma.md` — her rakam kaynaklı, bugünkü karşılıklar hesaplandı
- [ ] `senaryo.md` — 12 chapter, 1.650–1.950 kelime (`wc -w`), öz-denetim tamam
- [ ] `sahneler.json` — her sahnenin `anlatim` alanı senaryodan **birebir** kopya (hizalama buna dayanır)
  - ~240 sahne, ~130 benzersiz görsel; diğerleri `gorsel` + farklı `kadraj` ile yeniden kullanım
  - 8–12 `klip_prompt`; 4–6 `kart` — **kart sahnelerine en az 4 sn (~10 kelime) anlatım** düşmeli
  - Her chapter en az 10 sn (YouTube kuralı)
  - Shorts: 30–55 sn arası 2 aralık · 2 kapak (`K01`, `K02` görselleri)
- [ ] Şema kontrolü: `cd video-motoru && npx tsx -e "import {bolumOku} from './src/bolumOku'; bolumOku('../bolumler/NN-slug')"`
- [ ] `npm run promptlar -- NN-slug` → `promptlar.md`

## 2. Üretim (sen)
- [ ] Referans görselleri (R01…) → `gorseller/R01.png`
- [ ] Sahne görselleri → `gorseller/S001.png` … ; kapak görselleri → `gorseller/K01.png`, `K02.png`
- [ ] Klipler → `klipler/S014.mp4` …
- [ ] Ses: `senaryo.md` sonundaki okunacak metin → `ses/anlatim.mp3` (ya da `ses/01.mp3`, `02.mp3`…)
- [ ] (isteğe bağlı) müzik → `kanal/muzik/<dosya>.mp3` ve `sahneler.json` → `"muzik": "<dosya>.mp3"`

## 3. Kurgu (Claude)
- [ ] `cd video-motoru/hizalama && uv run python hizala.py ../../bolumler/NN-slug` → uyarıları oku
- [ ] `cd video-motoru && npm run onizleme -- NN-slug` → `cikti/onizleme.mp4` + `cikti/rapor.txt` (eksik görsel, kırpma, zamanlama uyarıları)
- [ ] Önizlemeyi izle; gerekirse `kadraj`/`hareket` düzelt
- [ ] `npm run render -- NN-slug` → `cikti/video.mp4`
- [ ] `npm run shorts -- NN-slug` → `cikti/short-1.mp4` …
- [ ] `npm run kapak -- NN-slug` → `cikti/kapak-1.png`, `kapak-2.png`
- [ ] `npm run paket -- NN-slug` → `cikti/youtube.md` (başlık, açıklama, chapters, etiketler) + `cikti/altyazi.srt`

## 4. Son kontrol
- [ ] Videodaki ve açıklamadaki her rakam `arastirma.md` ile eşleşiyor
- [ ] Kahramanın kırmızı eşyası her sahnede tutarlı; başka hiçbir şey kırmızı değil
- [ ] `rapor.txt` temiz (eksik görsel yok)
