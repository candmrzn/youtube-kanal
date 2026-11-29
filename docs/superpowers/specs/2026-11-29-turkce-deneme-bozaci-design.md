# Türkçe deneme bölümü: "60'larda İstanbul'da Bozacı" — tasarım

Tarih: 29 Kasım 2026 · Durum: onay bekliyor

## Neden
Kanal İngilizceden Türkçeye geçiyor ve hem yurtdışındaki hem Türkiye'deki eski meslekleri anlatacak. Sütçü bölümü bir deneme olarak kaldı. Bu bölüm de yayınlanmayacak; amacı üç şeyi tek videoda denemek:
1. **Görseller:** gouache stilinin Türkiye mekânlarında nasıl durduğu.
2. **Seslendirme:** Türkçe anlatım ve Türkçe ses.
3. **Efektler:** kamera hareketleri, atmosfer, kartlar, klipler ve yeni eklenen **ses efektleri**.

Başarı ölçütü: kullanıcı videoyu izleyip "kanal böyle olacak" ya da "şu değişmeli" diyebilecek.

## Hedefler
- ~3 dakikalık, tek hikâyeli, baştan sona eksiksiz bir bölüm (kanca → hikâye → döngüsel son).
- Türkçe anlatım: ikinci tekil şahıs, şimdiki zaman, kısa cümleler (spec §5 aynen geçerli).
- Motorda üç değişiklik: Türkçe dil desteği, ses efektleri, daha yumuşak kamera.

## Hedef dışı
- Kanalın tasarım belgesini, konu listesini ve şablonlarını Türkçeye çevirmek (deneme sonucuna göre ayrı iş).
- Shorts ve kapak (deneme yayınlanmayacak; motor bunları yine üretebilir ama değerlendirilmez).
- Sütçü bölümünü Türkçeleştirmek.

## Kaçınılacaklar
- Uydurma tarihsel bilgi. Fiyat, tarih, kural yalnız `arastirma.md`'de kaynaklıysa girer; doğrulanamayan rakam hiç kullanılmaz.
- @dununbirinde'nin konularını (sanayi, taksi, bakkal, askerlik) taklit etmek.

## Yaklaşımlar (seçilen: 1)
1. **Türkiye'de geçen yeni bir meslek** — üç şeyi birden dener. *Seçildi.*
2. Yurtdışı meslek, Türkçe anlatım — Türkiye görselliği denenmemiş kalır.
3. İki kısa sahne (Türkiye + yurtdışı) — 3 dakikada tek hikâye akışı bozulur.

## Konu (Claude'un seçimi)
**Bozacı çırağı, İstanbul, bir kış gecesi, 1960'lar.** Fener ışığı, kar, Arnavut kaldırımı, cumbalı ahşap evler, uzaktan gelen "Boozaaa!" nidası. Görsel ve ses efekti açısından zengin, @dununbirinde'de yok. Kesin yıl araştırmada kaynaklara göre seçilir.

## Bölüm ölçüleri
| | Değer |
|---|---|
| Süre | ~3 dk (≈ 380–420 Türkçe kelime) |
| Chapter | 4 |
| Sahne | ~45 |
| Benzersiz görsel | ~25–30 + karakter referansları |
| Klip | 2–3 (Flow, 720p, 18 kredi) |
| Bilgi kartı | 1–2, yalnız kaynaklı bilgiyle |
| Ses efekti | ~6–10 |

## Motor değişiklikleri

### 1. Türkçe dil desteği
- `sahneler.json`'a `dil` alanı (`"tr"` | `"en"`, varsayılan `"en"`, sütçü bozulmaz).
- Hizalama: `dil: "tr"` ise çok dilli Whisper modeli (`small`, `language="tr"`); Türkçe metin normalizasyonu (büyük/küçük harf `İ/ı` dahil). Senaryoda sayılar yazıyla yazılır.
- Şema şu an tam 12 chapter istiyor → 1–12 arası. Klip uyarısı bölüm süresine göre ölçeklenir.
- Türkçe büyük harf (`i → İ`) her yerde `toLocaleUpperCase("tr")` ile.
- Fontlar (Zilla Slab, Courier Prime) Türkçe karakterleri (ğ ş ı İ ç ö ü) kapsıyor mu kontrol edilir; kapsamıyorsa benzer bir font seçilir.

### 2. Ses efektleri
- Sahneye isteğe bağlı `sesler` listesi: `{ ad, gecikme?, sure?, seviye? }`. Dosya `ses/efekt/<ad>.mp3`.
- `sure` verilirse efekt o kadar saniye çalar (gerekirse döngüyle) ve sahne sınırını aşabilir; ortam sesi (rüzgâr, kar) böyle uzatılır. Giriş/çıkışta kısa ses yükselip alçalması (fade).
- Seviye anlatımın altında kalır (varsayılan ~0.35; müzik 0.1).
- Kaynak: **ElevenLabs Sound Effects** (kullanıcının hesabı var). Claude `promptlar.md`'ye "Ses efektleri" bölümü yazar; kullanıcı üretir ve dosyayı adıyla kaydeder. Eksik efekt raporda listelenir, render durmaz.

### 3. Daha yumuşak kamera (Claude'un önerisi; deneme videosunda değerlendirilecek)
- **Aynı görseli kullanan ardışık sahneler tek, kesintisiz hareket olur.** Bugün her sahne hareketi baştan başlatıyor; aynı görsel tekrar edince görüntü geri sıçrıyor. Sarsıntının asıl kaynağı bu.
- Hareket genliği azalır: zoom ×1.08 → ×1.05, pan %6 → %4.
- Farklı görseller arasında kısa çapraz geçiş (~10 kare). Chapter sınırlarındaki kararma kalır.

## Seslendirme
- ElevenLabs'te Türkçe bir anlatıcı sesi. Claude seçim için kısa bir Türkçe test pasajı hazırlar; kullanıcı 2–3 ses dener ve seçer (`kanal/ses-ayarlari.md`'ye yazılır).

## Akış (kullanıcının yaptıkları kalın)
1. Claude: araştırma (`arastirma.md`, kaynaklı), senaryo, `sahneler.json`, `promptlar.md` (görsel + klip + ses efekti).
2. **Kullanıcı:** Türkçe ses seçer, anlatımı üretir.
3. **Kullanıcı:** görselleri Flow'da üretir (ya da Claude tarayıcı otomasyonuyla, önceki gibi), klipleri ve ses efektlerini üretir.
4. Claude: motor değişiklikleri (testlerle), hizalama, önizleme, 1080p render.

## Builder'a kalanlar
Sahne bölümlemesi, efektlerin hangi sahnelere düşeceği, kart türleri, araştırmaya göre kesin yıl, yeni dosya adları.
