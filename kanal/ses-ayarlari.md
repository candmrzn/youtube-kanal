# Anlatıcı sesi — kilitli ayarlar

*Aşama 0 ses testinde seçildi (2026-11-29). Kanal genelinde tek ses kullanılır (spec §8.4).*

| Ayar | Değer |
|---|---|
| Sağlayıcı | ElevenLabs (Minimax yerine; ses testinde kullanıcı seçti) |
| Model | `eleven_v4` |
| Ses adı | North - Cinematic Warm Narrator |
| Ses ID | `88GwWRsawoO01iRL6NA7` |
| Dil / aksan | İngilizce / Amerikan, derin sıcak bariton |
| Hız | `eleven_v4`'te hız ayarı yok. Varsayılan tempo; gerekirse `[slowly]` etiketi |
| Ton (pitch) | Sesin kendi tonu, ayar yok |
| Duygu / stil ayarı | Etiketsiz düz okuma (anlatıcı yorum yapmaz). Etiket yalnız gerekirse ve seyrek |
| Cümle arası duraklama işareti | Noktalama yeterli. Daha uzun duraklama için `…` ya da `[pause]` |
| Chapter arası duraklama | `[long pause]` |
| Tek seferde kabul edilen azami karakter | doğrulanacak (bölüm ~11.000 karakter; gerekirse chapter sınırlarında parçala) |
| Çıktı biçimi | mp3, 44.1 kHz |

**Notlar:**
- Minimax'ın `<#0.6#>` işaretleri ElevenLabs'te çalışmaz, metin olarak okunabilir. Okunacak metinde kullanma.
- `eleven_v4` sayıları yazıldığı gibi okur. "1962", "eight pence ha'penny" gibi ifadeler senaryodaki haliyle kalır. Yanlış okunan kelime olursa IPA ile düzeltilir (`/.../`).
- Ses testi: aynı pilot pasajı Arthur, Chris (İngiliz), Robert ve North (Amerikan) ile denendi; ElevenLabs flow: "Anlatıcı ses testi — milkman pilot".
- İngiliz bölümlerinde de aynı ses kullanılır (spec §8.4: tek anlatıcı). Diyaloglar da aynı sesle, karakter taklidi yapmadan okunur.

---

# Türkçe kanal — Gemini TTS (seçilen ses, 30 Kasım 2026)

| Ayar | Değer |
|---|---|
| Araç | Google AI Studio → Generate speech (Playground, ücretsiz; API anahtarı ve faturalandırma gerekmedi) |
| Model | Gemini 3.8 Flash TTS (`gemini-3.8-flash-tts`) |
| Ses | **Sadaltager** ("Knowledgeable", orta perde) |
| Stil | "Masalcı": çocukluğunu anlatan sıcak, biraz yaşlı İstanbullu anlatıcı; doğal tempo, duygusal anlarda yumuşak duraklar. Tam talimat `senaryo.md` → Seslendirme bölümünde |
| Metin | Aynı bölümdeki etiketsiz metin. Köşeli `[...]` etiket yok: Gemini onları okur. Yalnız Gemini'nin `<...>` etiketleri |
| Çıktı | `ses/anlatim.wav` (ya da `.mp3`) |

Not: Voice Design (sesi tarifle tasarlama) ücretli katmanda. ElevenLabs (Fatih) bütçe nedeniyle bırakıldı.

# Türkçe kanal — ElevenLabs (bozacı denemesinde kullanılan)

*30 Kasım 2026: bozacı deneme bölümü ElevenLabs `eleven_v4` ile **Fatih – Warm Turkish Audiobook** sesiyle, `senaryo.md`'deki duygu etiketli metinden tek parça (`ses/anlatim.mp3`) üretildi. Dosya adındaki ayarlar: stabilite 50, benzerlik 75.*

# Türkçe kanal — Chatterbox Multilingual (Kaggle, ücretsiz yedek yol)

*29–30 Kasım 2026: Türkçe deneme bölümü kullanıcının kendi sesinden klonlanarak Kaggle'ın ücretsiz GPU'sunda üretilir. Yerelde (M1, 8 GB) çalıştırma denendi; bir cümleyi 51 dakikada bitiremedi, bilgisayarı kilitledi. ElevenLabs ayarları İngilizce pilot için arşivdir.*

| Ayar | Değer |
|---|---|
| Araç | `video-motoru/seslendirme/` (Kaggle notebook + `ses_uret.py`; adımlar README'de) |
| Referans ses | `kanal/ses-referans.wav` (kullanıcının 10,6 sn'lik Türkçe kaydı) |
| Anlatım | `Ayar(abarti=0.5, cfg=0.3)` |
| Nidalar (vurgu) | `vurgu_abarti=0.9`, `vurgu_cfg=0.35`; en sona üretilir (1.3/0.2 T4'te CUDA hatası verdi) |
| Parça | ≤300 karakter, chapter'ı aşmaz; çıktı `ses/01.mp3`, `ses/02.mp3` … |
