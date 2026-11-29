# İngilizce Meslek Hikâyeleri Kanalı — Tasarım Belgesi

*Tarih: 29 Kasım 2026 · Durum: taslak, onay bekliyor*
*Referans analiz: `dununbirinde-analiz/RAPOR.md`*

---

## 1. Amaç ve neden

Dünün Birinde'nin (TR) kanıtlanmış formatını İngilizce yeni bir kanala taşımak: **"What If You Were a [meslek] in [yıl/yer]?"** İzleyiciyi ikinci şahıs anlatımıyla geçmişteki bir mesleğin içine sokan, illüstrasyonlu ve anlatıcı sesli hikâye videoları.

**Bu kanalı ayıran şey izleyicinin duygusu.** Dünün Birinde'nin izleyicisi o hayatı yaşamış, "aynen böyleydi" diyor. Bizim izleyicimiz yaşamamış. Hedef duygu: **"Wait — people actually lived like this?"** Merak, şaşkınlık ve "ben bir hafta dayanır mıydım?" sorusu.

Bu fark; konu seçimini, kancaları, bilgi yoğunluğunu ve yorum çağrılarını belirler (bkz. §5, §6).

## 2. Hedefler, hedef olmayanlar, anti-hedefler

**Hedefler**
- Tek bir bölümün bütün üretim hattının çalıştığı bir pilot: senaryo → görseller → ses → animasyonlu kurgu → yayına hazır paket.
- Sonraki bölümlerin aynı kalitede ve tutarlılıkta, şablonla üretilebilmesi.
- Dünün Birinde'den **ayırt edilebilir** bir görsel kimlik: ilk bakışta "kopya kanal" denmemeli.
- Kullanıcının bölüm başına iş yükü: görselleri Flow'da üretmek + sesi ElevenLabs'te üretmek. Gerisi otomatik.

**Hedef olmayanlar (bu aşamada)**
- YouTube'a otomatik yükleme, kanal kurulumu, banner/logo tasarımı.
- Özgün müzik besteleme (telifsiz kütüphane müziği kullanılır).
- Tam karakter animasyonu (çizgi film). Hareket kamera, atmosfer ve seçilmiş kısa yapay zekâ klipleriyle sağlanır.
- 1920 öncesi dönemler (ileride "özel bölüm" olarak).

**Anti-hedefler (teknik olarak çalışsa bile başarısızlık sayılır)**
- **Uydurma tarihsel bilgi.** Meraklı izleyici kontrol eder; tek bir yanlış rakam yorumlarda güveni yıkar. Karakterler kurgu, ama fiyatlar, ücretler, kurallar, araçlar ve olaylar gerçek ve kaynaklı olmalı.
- Ders anlatır gibi bir belgesel tonu. Bilgi hep sahnenin içinden verilir.
- Dünün Birinde'nin karakter tasarımının, paletinin veya kapak düzeninin birebir kopyası.
- Bölüm içinde karakterin değişmesi (yüz, saç, kıyafet tutarsızlığı).

## 3. Kısıtlar

| Kısıt | Etkisi |
|---|---|
| Görseller **Google Flow** ile, kullanıcı tarafından üretilir | Tüm görseller hazır prompt olarak verilir. Karakter tutarlılığı Flow'un referans görsel ("ingredients") özelliğiyle sağlanır. Görsellerde yazı istenmez; yazılar kurguda eklenir. |
| Ses **ElevenLabs** (`eleven_v4`) ile, kullanıcı tarafından üretilir *(ses testinden sonra Minimax'tan geçildi)* | Senaryo okumaya hazır düz metin olarak verilir. Duraklamalar noktalamayla, chapter sınırları `[long pause]` etiketiyle belirtilir. |
| Animasyon ve kurgu yereldeki makinede yapılır (Apple M1, 8 GB RAM) | Remotion ile kodla kurgu. Render yavaş olabilir; uzun video bölüm bölüm render edilip birleştirilebilir. |
| Gerçek karakter hareketi yerelde üretilemez | Kilit sahneler için Flow'un görselden-videoya özelliğine prompt verilir. Kullanıcı kısa klipleri üretir, kurguya bunlar eklenir. |
| Dil İngilizce, hedef kitle ABD + Avrupa | Ölçü birimleri ve para birimleri o ülkenin dönemine göre verilir, yanına bugünkü karşılığı eklenir (bkz. §5.4). |

## 4. Yaklaşımlar

| | Yaklaşım | Artı | Eksi |
|---|---|---|---|
| 1 | Önce kapsamlı kanal kılavuzu, sonra pilot | Sağlam şablon | Kurallar sahada denenmeden yazılır |
| 2 | Önce pilot, kılavuz ondan çıkarılır | Hızlı, somut | 2. bölümde tutarlılık zorlanır |
| **3** | **Kısa kılavuz + onu uygulayan pilot, ayırt edici görsel kimlik ve prompt şablonları dahil** | Kılavuz pilotla test edilir; kopya görünme riski baştan çözülür; ilk video hemen üretilebilir | Pilot öncesi bir stil testi turu gerektirir |

**Seçilen: 3** (kullanıcı onayladı). Neden: hem tekrar edilebilir bir sistem hem de hemen üretilebilir bir ilk bölüm veriyor, görsel kimlik sorununu da baştan ele alıyor.

## 5. Anlatım kılavuzu

### 5.1 Ses ve dil
- **İkinci tekil şahıs, şimdiki zaman:** *"You pull the float up to number 14. The bottles rattle. Nobody's awake yet."*
- **Kısa cümleler:** ortalama 5–9 kelime. Uzun cümle yalnızca ritmi kırmak için.
- **Duygu söylenmez, gösterilir:** "He's angry" değil, *"He folds the note. Puts it in his pocket. Says nothing at dinner."*
- **Her sahnede en az bir duyu:** koku, ses, ısı, doku.
- **Her sahnede bir dönem nesnesi, adıyla:** *"a Ford F-100"*, *"a Bakelite headset"*, *"a ten-shilling note"*.
- **Anlatıcı yorum yapmaz.** "Those were the days" yok, ders çıkarma yok.
- Diyaloglar kısa ve tırnak işaretsiz, düz cümle olarak okunur; kim konuştuğu bir önceki cümleden anlaşılır.
- İngiliz bölümlerinde İngiliz, Amerikan bölümlerinde Amerikan yazımı ve deyimleri kullanılır.

### 5.2 Uzunluk ve tempo
- Hedef süre 11–13 dakika. Konuşma hızı ~150 kelime/dk, yani **1.650–1.950 kelime**.
- Devam bölümleri 15–20 dakikaya çıkabilir.

### 5.3 Kancalar (ilk 20 saniye)
Bu kitle o hayatı yaşamadığı için ortak anı kancası kullanılmaz. Her bölüm bu kalıplardan birini kullanır:

1. **Today / Back then karşıtlığı (varsayılan):** *"Today, your milk comes from a fridge you walk past without looking. In 1962, a man left it on your step before you woke up. This time, you're that man."*
2. **Şaşırtıcı bilgi:** *"In 1950s America, the most dangerous seat in a bowling alley wasn't in front of the pins. It was behind them."*
3. **İlk günün kuralı:** *"On your first day at the exchange, the supervisor tells you one rule. Never say 'hello.'"*

Kancadan sonra en geç 20. saniyede: **kesin tarih + yer + "this time, you…"** geçişi. *"March 1962. Hackney, East London. 4:10 in the morning."*

Giriş müziği, logo, "welcome back" yoktur. İlk kelimeden itibaren hikâye başlar.

### 5.4 Bilgi verme
- Rakamlar gerçek ve kaynaklıdır. Önemli rakamlara bugünkü karşılığı eklenir: *"Four pounds ten a week. About a hundred and ten today."* Hesaplama yöntemi (resmi enflasyon hesaplayıcısı) bölümün kaynak dosyasında not edilir.
- Bölüm başına 4–6 **bilgi kartı** (bkz. §7.4): ücret, fiyat, çalışma saatleri, zaman atlaması, harita/rota.
- Açıklama gerektiren kurallar karakter ağzından verilir: usta, amir, kıdemli iş arkadaşı.

### 5.5 Karakterler
- Kahraman: "you". Adı söylenmez ya da yalnızca başkalarının taktığı lakapla anılır.
- 4–6 isimli yan karakter. Her biri tek cümlelik ayırt edici özellikle tanıtılır: *"Reg. Twenty years on this round. Never once checked the order book."*
- Kahramanın cinsiyeti mesleğe göre seçilir (ör. santral operatörü bölümünde kadın).

### 5.6 Bölüm yapısı (12 chapter)
1. Kanca: bugünle karşılaştırma veya şaşırtıcı bilgi
2. Tarih + yer + "this time, you…"
3. İlk gün: şaşkınlık, ilk ritüel, ilk şaka
4–5. İşi öğrenmek: kurallar, aletler, yan karakterler
6. Para: ilk ücret, bilgi kartı
7. Dış dünya: dönemin olayı (grev, kış, maç, kriz)
8. Bir aksilik ya da tehlike
9. Kırılma: işi değiştiren yenilik veya kayıp
10. Ustalaşma: artık kuralları sen biliyorsun
11. Rol değişimi: yeni gelen birine sen öğretiyorsun
12. Kapanış: açılış imgesinin tersine çevrilmiş tekrarı, 3–6 kelimelik bir diyalogla biter

**Chapter adları** bölümdeki diyalog alıntılarıdır: *"Never Say Hello"*, *"Two Pints and a Note"*.

### 5.7 Kapanış ve CTA
Hikâye son cümlede biter. Ardından bir saniyelik boşluk ve hikâyeye bağlı tek cümlelik çağrı:
- *"Would you have lasted a week on this round? Tell me in the comments. And if you want to live another forgotten job, subscribe."*
- Sık kullanılacak soru: *"Which job should we live next?"* (konu havuzunu yorumlardan beslemek için).

## 6. Konu stratejisi

**Dönem:** çekirdek 1920–1990. **Coğrafya:** ABD ve Batı/Kuzey Avrupa, dengeli dağılım.

**Konu seçme ölçütleri** (bir konu en az üçünü karşılamalı):
- Bugün kaybolmuş ya da tamamen değişmiş
- Bir "ilk gün ritüeli" veya çırak şakası var
- Görsel olarak zengin (mekân, alet, kıyafet)
- Para ve çalışma koşulları hakkında şaşırtıcı rakamlar var
- Seriye uygun (aynı karakterlerle devam bölümü yapılabilir)

**İlk 30 konu adayı** (sıralama ve son seçim üretime göre esnek):

| # | Konu | Yer / yıl |
|---|---|---|
| 1 | **Milkman (pilot)** | London, 1962 |
| 2 | Pinsetter boy in a bowling alley | Chicago, 1951 |
| 3 | Telephone switchboard operator | New York, 1948 |
| 4 | Coal miner's first year | South Wales, 1974 |
| 5 | Ironworker on a skyscraper | New York, 1930 |
| 6 | Long-haul trucker | Route 66, 1958 |
| 7 | Typist in a typing pool | London, 1965 |
| 8 | Dockworker | Hamburg, 1956 |
| 9 | Lighthouse keeper | Scotland, 1972 |
| 10 | Elevator operator | Chicago, 1947 |
| 11 | Ice delivery man | Philadelphia, 1928 |
| 12 | Paperboy | Ohio, 1966 |
| 13 | Steel mill worker | Pittsburgh, 1977 |
| 14 | Railway signalman | Yorkshire, 1959 |
| 15 | Soda jerk | New Jersey, 1949 |
| 16 | Gas station attendant | California, 1964 |
| 17 | Shipyard apprentice | Glasgow, 1961 |
| 18 | Gondolier's apprentice | Venice, 1970 |
| 19 | Projectionist | Paris, 1955 |
| 20 | Lumberjack | Oregon, 1938 |
| 21 | Car factory line worker | Detroit, 1969 |
| 22 | Fishing trawler deckhand | Hull, 1967 |
| 23 | Cab driver | New York, 1978 |
| 24 | Bricklayer's apprentice | Munich, 1953 |
| 25 | Newspaper typesetter | London, 1980 |
| 26 | Stock exchange runner | New York, 1969 |
| 27 | Night-shift baker | Paris, 1962 |
| 28 | Postman | Rural Ireland, 1960 |
| 29 | Video rental clerk | Seattle, 1989 |
| 30 | Airline stewardess | Pan Am, 1966 |

**Pilot neden "London Milkman, 1962":** Gece yarısından önce başlayan iş günü, elektrikli süt arabası (milk float), kapıdaki notlar, cuma tahsilatı ve **veresiye defteri** (Dünün Birinde'nin bakkal bölümündeki kanıtlanmış ritüel), çok duyusal sahneler (şişe şıngırtısı, soğuk, kuşlar), ve süpermarketlerle gelen düşüşün güçlü bir "today vs back then" kapanışı. Görsel olarak sokaklar, teraslı evler ve araçlar tutarlı üretilebilir.

## 7. Görsel kimlik

### 7.1 Dünün Birinde'den ayrışma
| Öğe | Dünün Birinde | Bizim kanal (öneri) |
|---|---|---|
| Karakter | Bembeyaz yuvarlak yüz, iki nokta göz, siyah kâkül | Sade oval baş, **gerçekçi farklı ten renkleri**, küçük nokta gözler, ağız yok, belirgin burun çizgisi yok |
| Kahraman işareti | Yok (saç ile) | **"Kırmızı iplik":** kahraman her bölümde, mesleğine uygun **tek bir sinyal kırmızısı öğe** taşır (atkı, kep, eldiven, kalem). İzleyici kalabalık sahnede "sen"i hemen bulur. Kapakta da marka işareti olur. |
| Çizim | Temiz çizgi, düz renk | **Orta yüzyıl baskı/editoryal illüstrasyon:** sınırlı palet, koyu kahve-siyah kontur, hafif risograf/kağıt dokusu |
| Palet | Sıcak, soluk bej-hardal | **Soğuk kağıt tabanı:** arduvaz mavisi, petrol yeşili, krem, kurşun gri + vurgu olarak yalnızca sinyal kırmızısı |
| Bilgi kartları | Ahşap masa + krem kâğıt | **Arşiv belgesi:** koyu arduvaz zemin üstünde daktilo yazılı fiş/defter kâğıdı, mürekkep damgası |
| Kapak | Beyaz kalın sans-serif, sarı/kırmızı kelime | Krem renkli **dar slab-serif** başlık, anahtar kelime sinyal kırmızısı, köşede damga şeklinde **"1962 · LONDON"** rozeti |

Bu tablo bir **öneridir**. Pilot öncesi stil testinde (§9, Aşama 0) doğrulanır ya da değiştirilir.

### 7.2 Stil bloğu (her görsel promptunun sonuna aynen eklenir)
```
Style: mid-century editorial illustration, limited muted palette of slate blue,
teal, cream and lead grey, with signal red used ONLY on the main character's
signature item. Bold dark brown-black ink outlines, flat color fills, subtle
risograph paper grain. Characters have simple oval heads, small dot eyes, no
mouth, natural varied skin tones, simplified hands. Period-accurate setting,
props and vehicles. Calm cinematic composition, soft natural light.
No text, no letters, no signs with writing, no watermark. 16:9.
```
Stil testinden sonra bu blok kilitlenir ve `kanal/stil-blogu.txt` dosyasında tutulur.

### 7.3 Karakter referansları
Her bölümün başında Flow'da şunlar üretilir:
- Kahraman: önden, yandan ve arkadan karakter sayfası (character sheet), düz arka plan
- Her ana yan karakter için tek bir karakter sayfası
- 1–2 ana mekân için boş mekân görseli (ör. süt deposu, sokak)

Sonraki her sahne promptunda ilgili karakter ve mekân görselleri Flow'a referans olarak verilir. Promptlar hangi referansların ekleneceğini açıkça listeler.

### 7.4 Bilgi kartları (kodla çizilir, görsel üretilmez)
Kart türleri: **takvim/tarih**, **zaman çizgisi** (iki tarih arası ilerleme), **ücret/fiyat** (o zamanki rakam + bugünkü karşılığı), **çubuk karşılaştırma**, **saat** (vardiya saatleri), **harita/rota**, **liste** (eşyalar, kurallar). Tüm kartlar §7.1'deki arşiv belgesi estetiğinde, Remotion ile animasyonlu (daktilo yazımı, damga basma, çizginin dolması).

### 7.5 Kapak formülü
- Metin **2–4 kelime**, konu değil çatışma/sonuç: *"NEVER SAY HELLO"*, *"THE ROUND IS YOURS"*, *"4 A.M., EVERY DAY"*.
- Bir kelime sinyal kırmızısı.
- Kahraman yakın plan, net bir duygu ifadesiyle (kapakta ağız ve kaş eklenebilir, video içinden daha ifadeli).
- Köşede yıl + yer damgası.
- Görsel Flow'da metinsiz üretilir, metin ve damga kurgu aşamasında kodla eklenir. Her bölüm için 2 kapak varyantı verilir (YouTube'un A/B testi için).

### 7.6 Shorts
- Uzun videodan 30–55 saniyelik tek sahne kesitleri, 9:16.
- Sahne görselleri 16:9 üretildiği için Shorts kadrajı merkezden kırpılır. Bu yüzden sahne promptlarında ana özne **kadrajın ortasında** tutulur.
- Sol üstte arşiv fişi biçiminde küçük başlık etiketi. Açıklamada uzun videoya bağlantı.

## 8. Hareket ve kurgu

### 8.1 Kesme temposu ve görsel sayısı
- Hedef: ortalama **~3 saniyede bir kare değişimi** (Dünün Birinde ~2 sn).
- 12 dakikalık bölüm ≈ 240 kesme. Bunun için **~120–140 benzersiz görsel** üretilir. Kalan kesmeler aynı görselin farklı kadrajlarından (geniş plan → yakın plan kırpma) elde edilir. Bu, kullanıcının Flow iş yükünü yarıya indirir.
- Bunun için sahne görselleri yüksek çözünürlükte üretilir. Kırpılan yakın plan en az 1080p kalmalıdır.
- **Çözünürlük gerçeği Aşama 0'da ölçülür.** Flow'dan indirilen görsel 2K veya üstüyse yukarıdaki plan geçerlidir. Yalnızca ~1K ise iki önlem alınır: (a) kırpma en fazla 1,25× ile sınırlanır ve benzersiz görsel sayısı ~170'e çıkar; (b) yerelde bir büyütme (upscale) adımı eklenir. Büyütme yöntemi builder'a bırakılmıştır. *(Benim kararım.)*

### 8.2 Hareket türleri (kodla)
- **Ken Burns:** yavaş yakınlaştırma/uzaklaştırma ve yatay/dikey kaydırma (her karede varsayılan).
- **Parallax:** gerekli karelerde görüntü 2–3 derinlik katmanına ayrılıp farklı hızlarda kaydırılır. (Katman ayırma yöntemi builder'a bırakılmıştır; uygun değilse bu efekt atlanabilir.)
- **Atmosfer katmanları:** ampul titremesi, toz zerreleri, nefes buharı, yağmur, sis, ekran gren dokusu.
- **Geçişler:** varsayılan sert kesme. Zaman atlamalarında kısa kararma veya bilgi kartı.

### 8.3 Yapay zekâ klipleri (Flow görselden-videoya)
- Bölüm başına **8–12 kilit sahne** için 3–6 saniyelik kısa klip: el hareketi, kapı açılması, araç hareketi gibi.
- Her biri için ayrı bir "motion prompt" verilir (kamera sabit, tek ve küçük bir hareket, stil korunur).
- **Bütçe:** Kullanıcının aboneliği Google AI Pro. Aylık kredi miktarı ve klip başına kredi maliyeti (hızlı ve kaliteli video modelleri farklı harcar) Aşama 0'da Flow arayüzünden okunur. Varsayım: haftada bir bölüm ve aylık kredinin büyük kısmı kliplere ayrılır. Bu yüzden klipler hızlı modelle üretilir ve bölüm başına 8–12 ile sınırlanır. Kredi daha bol çıkarsa sayı artırılabilir. Görsel üretimi krediden ayrı sayılıyorsa görsel sayısı sorun değildir; sayılıyorsa §8.1'deki kırpma planı daha önemli hale gelir.
- Kullanıcı klipleri `S014.mp4` gibi sahne kimliğiyle adlandırır. Kurgu, klip varsa görseli otomatik olarak klip ile değiştirir.

### 8.4 Ses
- **Kanal genelinde tek anlatıcı sesi** (kullanıcının kararı). Sakin, sıcak, orta-pes, yetişkin bir ses. **Seçilen: ElevenLabs "North - Cinematic Warm Narrator"** (Amerikan aksanlı sıcak bariton; kullanıcı ses testinde İngiliz adaylara tercih etti, İngiliz bölümlerinde de aynı ses kullanılır). Hız ~150 kelime/dk. Ses ve ayarları (hız, ton, duraklama değerleri) Aşama 0'da seçilip `kanal/ses-ayarlari.md` dosyasına kilitlenir.
- Bölüm içindeki diyaloglar da aynı sesle okunur. Farklı karakter sesi kullanılmaz; kimin konuştuğu metinden anlaşılır.
- Fon müziği: telifsiz kütüphaneden (ör. YouTube Audio Library), sade piyano/yaylı, anlatının ~-20 dB altında. Kullanıcı seçer veya ben öneririm.
- Ortam sesleri (isteğe bağlı): telifsiz ses efektleri, düşük seviyede.

## 9. Üretim hattı

### Aşama 0 — Kanal kurulumu (bir kez)
1. **Stil testi:** 3 stil varyantı promptu (ana öneri + 2 alternatif), her biri aynı 3 sahne için. Kullanıcı Flow'da üretir, birini seçer. Stil bloğu kilitlenir.
2. **Ses testi:** 30 saniyelik örnek metin (bir Amerikan, bir İngiliz sahnesi). Kullanıcı 2–3 ses dener ve kanalın tek sesini seçer.
3. **Flow ölçümü:** Kullanıcı stil testindeki görsellerin indirilen çözünürlüğünü ve bir görsel ile bir klibin kaç kredi harcadığını bildirir. §8.1 ve §8.3'teki sayılar buna göre kesinleşir.
4. **Kanal adı:** öneri listesinden kullanıcı seçer (bkz. §11).

### Aşama 1 — Bölüm üretimi
| Adım | Kim | Çıktı |
|---|---|---|
| 1. Araştırma ve kaynak dosyası | Ben | `arastirma.md`: tarih, ücretler, fiyatlar, kurallar, araçlar ve kaynak bağlantıları |
| 2. Senaryo | Ben | `senaryo.md`: okunacak metin, 12 chapter |
| 3. Sahne listesi | Ben | `sahneler.json`: her sahne için kimlik, anlatım cümlesi, görsel promptu, referanslar, hareket türü, varsa bilgi kartı ve klip promptu |
| 4. Prompt paketi | Ben | `promptlar.md`: Flow'a kopyalanacak, sıralı ve numaralı promptlar |
| 5. Görseller ve klipler | Kullanıcı | `gorseller/S001.png …`, `klipler/S014.mp4 …` |
| 6. Seslendirme | Kullanıcı | `ses/anlatim.mp3` |
| 7. Zamanlama | Ben | Whisper ile kelime zamanları, senaryoyla hizalama → her sahnenin başlangıç/bitişi |
| 8. Kurgu ve render | Ben | `cikti/video.mp4` (16:9, 1080p) |
| 9. Shorts | Ben | `cikti/short-1.mp4` … (2–3 adet) |
| 10. Paket | Ben | Başlık, 2 kapak varyantı, açıklama, chapter zamanları, etiketler, İngilizce altyazı (.srt) |

### "Ben" adımları nasıl çalışır
"Ben" ile işaretli adımları Claude, kullanıcıyla bir Claude Code oturumunda yapar. Kendi başına çalışan, API anahtarı gerektiren bir otomasyon **kurulmaz**. Builder şunları hazırlar: tekrar kullanılabilir şablonlar (senaryo, sahne listesi, araştırma dosyası), bir bölüm üretim kontrol listesi, ve yerelde tek komutla çalışan betikler (ses hizalama, render, Shorts, paket). Araştırma oturumdaki web erişimiyle yapılır ve her rakamın kaynağı `arastirma.md`'ye yazılır. *(Builder notu: konuşmada zaten bu şekilde kararlaştırıldı.)*

### Ses dosyası birden fazla parça olabilir
Seslendirme aracı tek seferde tüm metni seslendiremezse kullanıcı sesi parçalar halinde verir: `ses/01.mp3`, `ses/02.mp3` … Parçalar senaryo bölümleriyle (chapter) eşleşir. Hizalama adımı parçaları sırayla birleştirir ve aralarına kısa bir sessizlik ekler. *(Benim kararım.)*

### Klasör yapısı
```
Youtube Kanal Stil/
  kanal/                 stil bloğu, ses ayarları, kapak şablonu, konu listesi
  video-motoru/          Remotion projesi (tüm bölümler için ortak)
  bolumler/
    01-london-milkman-1962/
      arastirma.md  senaryo.md  sahneler.json  promptlar.md
      gorseller/  klipler/  ses/  cikti/
```

### Eksik dosya davranışı
Bir sahnenin görseli yoksa render durmaz: yerine gri bir yer tutucu ve sahne kimliği konur, ve eksik listesi raporlanır. Böylece kullanıcı ara önizleme alabilir.

## 10. Builder'a bırakılanlar
- Remotion bileşen yapısı, efektlerin uygulama yöntemi, parallax için katman ayırma tekniği.
- Whisper model boyutu ve hizalama algoritması (8 GB RAM sınırı gözetilerek).
- Render ayarları (codec, bit hızı), uzun videoyu parçalı render edip etmemek.
- `sahneler.json` şemasının tam alanları.
- Bilgi kartlarının yazı tipleri (telifsiz, ticari kullanıma uygun olmalı; slab-serif başlık + daktilo gövde).

## 11. Açık kalanlar (kullanıcının kararı)
- **Kanal adı.** Öneriler: *Once, For a Living* · *Someone Else's Shift* · *Yesterday's Jobs* · *Clock In, 1962* · *The Old Shift*. Seçim Aşama 0'da.
- **Stil** ve **hangi ses**: Aşama 0 testleriyle. (Tek ses kullanılacağı kararlaştırıldı.)
- Flow çözünürlüğü ve kredi maliyetleri: Aşama 0'da ölçülür; tasarım iki durumu da kapsıyor.
