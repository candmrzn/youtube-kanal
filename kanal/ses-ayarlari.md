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
