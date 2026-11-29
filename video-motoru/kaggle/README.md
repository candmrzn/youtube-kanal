# Kaggle'da ücretsiz klip üretimi (LTX-Video)

`klip_prompt`'lu sahneler için görselden ~4 saniyelik klip üretir. Model Kaggle'ın ücretsiz GPU'sunda çalışır.
Flow kredisi bittiğinde ya da çok sayıda klip gerektiğinde **yedek** yoldur; kalite Veo'nun biraz gerisindedir.

- **Model:** [Lightricks/LTX-Video-0.9.5](https://huggingface.co/Lightricks/LTX-Video-0.9.5) (2B). Lisans OpenRAIL-M: ticari kullanım serbest, Ek A'daki kötüye kullanım yasakları geçerli.
- **Çıktı:** 768×448, 24 fps, 97 kare (~4 sn). Kurgu 1080p'ye büyütür.
- **Kota:** Kaggle haftalık GPU kotası (yaklaşık 30 saat, cumartesi sıfırlanır; güncel değer Kaggle hesap ayarlarında).

## Bir kerelik hazırlık

1. kaggle.com'da hesap aç.
2. **Settings → Phone verification** ile telefonunu doğrula. GPU ve internet erişimi bunsuz açılmaz.
3. **Code → New Notebook → File → Import Notebook** ile bu klasördeki `klip-uret.ipynb`'yi yükle. Notebook'u sonraki bölümlerde de kullanırsın.

## Her bölümde

1. Veri paketini hazırla (klibi zaten olan sahneler atlanır; hepsini yeniden üretmek için `--hepsi` ekle):
   ```bash
   cd video-motoru && npm run kaggle -- 01-london-milkman-1962
   ```
   → `bolumler/<bolum>/cikti/kaggle-<bolum>.zip`
2. Kaggle'da **Datasets → New Dataset**: zip'i sürükle, adını `kaggle-<bolum>` koy, **Private** bırak, **Create**.
3. Notebook'u aç. Sağ panelde:
   - **Session options → Accelerator:** `GPU T4 x2` (ya da `GPU P100`)
   - **Session options → Internet:** `On`
   - **Input → Add Input:** az önce oluşturduğun dataset
4. **İlk sefer:** Ayarlar hücresinde `SADECE = ["S015"]` yap ve **Run All** de. Model indirmesi (~30 GB) birkaç dakika sürer. Sonuç beğenilirse `SADECE = None` yapıp ayarlar hücresini yeniden çalıştır.
5. Bitince sağdaki **Output** panelinden `klipler.zip`'i indir ve içindekileri bölümün `klipler/` klasörüne aç. Kurgu klipleri kendiliğinden kullanır.
6. **Session'ı durdur** (sağ üstteki güç düğmesi). Açık kaldıkça kota yer.

## Sorun çıkarsa

- **"güvenli moda geçiliyor"**: T4 ve P100 bf16 desteklemez. fp16 bozuk çıktı verir ya da bellek yetmezse notebook fp32'ye geçer. Çalışır ama klip başına birkaç kat yavaşlar. `rapor.txt` hangi modun kullanıldığını yazar.
- **Hareket çok az ya da stil kayıyor**: `ayar = klip_uret.Ayar(rehber=4.0)` ile prompta daha sıkı uyar. Farklı bir deneme için `tohum` değerini değiştir.
- **Klip çok uzun ya da kota hızlı bitiyor**: `Ayar(kare=73)` (~3 sn) ya da `Ayar(adim=25)`.
- **`klipler.json yok` hatası**: dataset notebook'a *Add Input* ile eklenmemiş.

## Dosyalar

- `klip_uret.py`: üretim mantığı. Veri paketine kopyalanır, notebook onu içe aktarır. Değiştirince paketi yeniden hazırla.
- `klip-uret.ipynb`: Kaggle notebook'u. Yalnız kurulum, ayar ve çağrı içerir.
- `test_klip_uret.py`: yerel testler (`uv run pytest`). Gerçek diffusers boru hattını minik bir rastgele modelle uçtan uca çalıştırır. Gerçek model ve GPU ile test **yalnız Kaggle'da** yapılabilir.
