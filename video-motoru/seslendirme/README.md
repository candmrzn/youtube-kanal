# Kaggle'da ücretsiz seslendirme (Chatterbox)

Bölümün anlatımını 300 karakterlik parçalar halinde seslendirir: `ses/01.mp3`, `ses/02.mp3` … Hizalama ve kurgu bu parçaları sırayla birleştirir.
ElevenLabs kredisi harcamaz ve bilgisayarı yormaz; anlatımı kendin okumadığın ya da ElevenLabs kullanmadığın durumlar için **ücretsiz yedek yol** budur.

- **Model:** [ResembleAI/chatterbox](https://huggingface.co/ResembleAI/chatterbox) (Multilingual, 23 dil, Türkçe dahil). Lisans MIT, ticari kullanım serbest. Her çıktıya duyulmayan bir filigran (Perth) ekler.
- **Kota:** Kaggle haftalık GPU kotası (yaklaşık 30 saat). Bir bölüm birkaç dakika sürer.
- **Bilgisayarında çalıştırma.** Model M1'de CPU'da çok yavaş çalışır ve makineyi kilitler. Üretim yalnız Kaggle'da yapılır.

## Referans ses (bir kerelik, önemli)

Chatterbox kendi Türkçe anlatıcısıyla gelmez, verdiğin kaydı taklit eder. Referans yoksa yerleşik İngilizce sesini kullanır ve Türkçeyi aksanlı okur.

- **5–10 saniyelik** temiz bir kayıt hazırla: tek konuşmacı, müzik ve yankı olmasın, anlatım tonunda (sakin, sıcak) olsun.
- Kanalın tamamı için `kanal/ses-referans.wav` olarak koy. Bir bölüme özel ses istersen `bolumler/<bolum>/ses/referans.wav` önce gelir. mp3, m4a ve flac da olur.
- **Yalnız hakkın olan bir sesi kullan:** kendi sesin ya da izin almış birinin sesi. ElevenLabs'teki North gibi kütüphane seslerini ya da tanınmış kişilerin seslerini klonlama.

## Bir kerelik hazırlık

1. kaggle.com hesabında telefon doğrulaması yapılmış olmalı (klip notebook'u için yaptıysan tamamdır).
2. **Code → New Notebook → File → Import Notebook** ile bu klasördeki `ses-uret.ipynb`'yi yükle.

## Her bölümde

1. Veri paketini hazırla:
   ```bash
   cd video-motoru && npm run seslendirme -- 02-istanbul-bozaci-1960lar
   ```
   Paket `bolumler/<bolum>/cikti/seslendirme-<bolum>.zip` olarak oluşur; içinde parçalar, referans ses ve betik vardır.
2. Kaggle'da **Datasets → New Dataset** aç. Zip'i sürükle, adını `seslendirme-<bolum>` koy, **Private** bırak ve **Create**'e bas.
3. Notebook'u aç ve sağ paneli ayarla:
   - **Session options → Accelerator:** `GPU T4 x2` (ya da `GPU P100`)
   - **Session options → Internet:** `On`
   - **Input → Add Input:** az önce oluşturduğun dataset
4. **Run All.** İlk hücre Chatterbox'ı kurar, sonra çekirdeği yeniden başlatır. "Kernel Restarting" penceresi çıkması normaldir; **Ok**'a bas, birkaç saniye bekle ve **Run All**'a bir kez daha bas. İlk hücre bu kez "Chatterbox kurulu" yazar.
5. İkinci hücrenin altında `pkg_resources is deprecated` diye kırmızı bir kutu görebilirsin. Bu bir uyarıdır, hata değildir. Önemli olan "Chatterbox hazır" satırıdır.
6. Model yüklenirken parantez içinde **GPU: Tesla T4** yazmalı. **CPU — yavaş olur** yazıyorsa Accelerator açık değildir.
7. **İlk sefer:** Ayarlar hücresinde `SADECE = ["01"]` yap ve hücreyi çalıştır, sonra en alttaki hücrede dinle. Beğenirsen `SADECE = None` yapıp hepsini üret.
8. Sağdaki **Output** panelinden `ses.zip`'i indir ve içindekileri bölümün `ses/` klasörüne aç. Orada `anlatim.mp3` varsa kaldır, çünkü hizalama ikisini birden kabul etmez.
9. Hizalamayı çalıştır, sonra kurguya bölüm kontrol listesindeki gibi devam et:
   ```bash
   cd video-motoru/hizalama && uv run python hizala.py ../../bolumler/<bolum>
   ```
10. **Session'ı durdur** (sağ üstteki güç düğmesi). Açık kaldıkça kota harcanır.

## Sorun çıkarsa

- **"KONTROL ET: süre metinle uyuşmuyor":** Chatterbox bazen metni yarıda keser ya da sonuna anlamsız ses ekler. Notebook böyle bir parçayı farklı tohumla 3 kez dener. Olmazsa en makul sonucu yazar ve rapora bu notu düşer. O parçayı dinle; gerekirse `SADECE = ["07"]` ve `Ayar(tohum=100)` ile yalnız onu yeniden üret.
- **Nida yeterince bağırılmıyor:** vurgu ayarını küçük adımlarla artır, ör. `Ayar(abarti=0.8, cfg=0.15, vurgu_abarti=1.0)`, ve yalnız vurgu parçalarını (`SADECE = ["02", "06", "12"]` gibi) yeniden üret. **1.3 ve üstü Kaggle T4'te CUDA hatası verdi**; dinleyerek ilerle.
- **`CUDA error: device-side assert triggered`:** GPU bu session'da artık kullanılamaz. Notebook işi durdurur, kalan parçaları ATLANDI diye yazar ve yeniden üretilecek `SADECE = [...]` listesini verir. **Run → Restart & clear cell outputs** yap, vurgu ayarını düşür ve o listeyle yeniden çalıştır.
- **Tempo çok hızlı:** `Ayar(cfg=0.2)`.
- **Okuma çok düz ve cansız:** `Ayar(abarti=0.6)`. İkisini birden fazla yükseltme, okuma hızlanır.
- **Aksan var:** referans ses ya yok ya da başka dilde. Türkçe referans koy; yine olmuyorsa `Ayar(cfg=0)`.
- **`Could not import module 'LlamaModel'`:** torch 2.6'ya inilmiş ama torchvision Kaggle'ın eski sürümünde kalmış. Notebook'un ilk hücresi torch, torchaudio ve torchvision'ı birlikte sabitler. Hata sürerse ikinci hücre "Asıl sebep → …" satırını yazar.
- **`parcalar.json yok` hatası:** dataset notebook'a *Add Input* ile eklenmemiş.
- **Kurulumda sürüm uyarıları:** Chatterbox torch 2.6 ister ve Kaggle'daki bazı başka paketlerle çakışır. Bu notebook o paketleri kullanmaz, uyarılar zararsızdır.

## Dosyalar

- `ses_uret.py`: üretim mantığı. Veri paketine kopyalanır, notebook onu içe aktarır. Değiştirirsen paketi yeniden hazırla.
- `ses-uret.ipynb`: Kaggle notebook'u. Yalnız kurulum, ayar, çağrı ve dinleme içerir.
- `test_ses_uret.py`: yerel testler (`uv run pytest`). Sahte modelle çalışır, torch gerektirmez.
- Parçalama `video-motoru/src/seslendirme.ts` içindedir. Sahnede `vurgu` alanı varsa (ör. `"Boozaaa!"`) o bölüm tek başına bir parça olur ve notebook onu `vurgu_abarti` / `vurgu_cfg` ile, bağırarak okumaya zorlar. Bu yüzden parça sayısı senaryodaki "300 karakterlik parçalar" listesinden fazla olabilir.
