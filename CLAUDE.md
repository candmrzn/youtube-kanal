# İngilizce meslek hikâyeleri kanalı

"What If You Were a [job] in [place, year]?" formatında YouTube bölümleri üreten proje.

- Tasarım (bağlayıcı): `docs/2026-11-29-ingilizce-kanal-tasarim.md`
- Referans kanal analizi: `dununbirinde-analiz/RAPOR.md`
- Bölüm akışı: `kanal/bolum-kontrol-listesi.md` — her bölümde baştan sona uygula
- Kanal sabitleri: `kanal/stil-blogu.txt` (her görsel promptunun sonuna; içindeki `{RENK_KURALI}` `npm run promptlar` ile doldurulur: kahraman sahnedeyse kırmızı yalnız imza eşyasında, yoksa hiç kırmızı yok — bölümün `sahneler.json` → `kahraman` alanı), `kanal/ses-ayarlari.md`, `kanal/konu-listesi.md`

## Yapı
- `bolumler/NN-slug/` — bir bölüm: `arastirma.md`, `senaryo.md`, `sahneler.json`, `promptlar.md`, `gorseller/`, `klipler/`, `ses/`, `cikti/`
- `video-motoru/` — Remotion (TypeScript). Testler: `npx vitest run`. Komutlar: `npm run promptlar|onizleme|render|shorts|kapak|paket -- <bolum>`
- `video-motoru/hizalama/` — Whisper hizalama (uv). Testler: `uv run pytest`. Komut: `uv run python hizala.py <bolum-klasoru>`
- `video-motoru/kaggle/` — Kaggle'da ücretsiz GPU ile LTX-Video klip üretimi (yedek yol; Flow öncelikli). Paket: `npm run kaggle -- <bolum>`; adımlar `video-motoru/kaggle/README.md`. Testler: `uv run pytest`
- `video-motoru/seslendirme/` — Kaggle'da ücretsiz GPU ile Chatterbox Multilingual seslendirme (ElevenLabs'e ücretsiz alternatif; Türkçe destekli). Paket: `npm run seslendirme -- <bolum>` → `ses/01.mp3 …`; referans ses `kanal/ses-referans.wav`; adımlar `video-motoru/seslendirme/README.md`. Testler: `uv run pytest`
- **Bulutta hizalama + render (GitHub Actions, bilgisayarı yormaz):** `npm run bulut -- <bolum> [--render] [--hizalama-yok]` → medyayı geçici `medya-<bolum>` Release'ine yükler, `.github/workflows/render.yml`'i çalıştırır, çıktıları `cikti/`'ya indirir, Release'i siler. Önce `git push origin main`. Depo public: `dununbirinde-analiz/` git'e girmez
- `video-motoru/derinlik/` — derinlik haritası (Depth Anything V2 Small, uv). Testler: `uv run pytest`. Komut: `uv run python derinlik.py <bolum-klasoru> [S005 ...]` → `gorseller/derinlik/<id>.png`; haritası olan görsel sahne kurguda otomatik derinlikli parallax ile oynar

## Kurallar
- **Uydurma tarihsel bilgi yok.** Karakterler kurgu; ücret, fiyat, kural, araç, olay gerçek ve `arastirma.md`'de kaynaklı.
- Anlatım: ikinci tekil şahıs, şimdiki zaman, kısa cümleler, göster-söyleme, döngüsel son (spec §5).
- Görsel promptlarında yazı/tabela istenmez; metin kodla eklenir.
- Kırmızı (`#C8372D`) yalnızca kahramanın imza eşyası ve vurgu için.
- Medya dosyaları git'e girmez (`.gitignore`).
