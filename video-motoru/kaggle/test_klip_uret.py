import json
import zipfile

import pytest
from PIL import Image

import klip_uret
from klip_uret import Ayar, calistir, gecerli, isleri_oku, kirp, veri_bul


def _paket(kok, ids=("S015", "S031")):
    veri = kok / "datasets" / "kullanici" / "kaggle-deneme"
    (veri / "gorseller").mkdir(parents=True)
    klipler = []
    for i, k in enumerate(ids):
        Image.new("RGB", (275, 154), (40 + 40 * i, 90, 120)).save(veri / "gorseller" / f"{k}.jpg")
        klipler.append({"id": k, "gorsel": f"gorseller/{k}.jpg", "prompt": f"{k} hareket"})
    (veri / "klipler.json").write_text(json.dumps({"bolum": "deneme", "klipler": klipler}))
    return veri


def _kareler(renk=(120, 100, 80), n=9):
    # gürültülü kareler: gerçek videoda std > 2 olur
    import numpy as np

    rng = np.random.default_rng(0)
    return [Image.fromarray((np.full((32, 32, 3), renk) + rng.integers(0, 30, (32, 32, 3))).astype("uint8")) for _ in range(n)]


# ---------------------------------------------------------------- yardımcılar


def test_veri_bul_ic_ice_klasorde_bulur(tmp_path):
    veri = _paket(tmp_path)
    assert veri_bul(tmp_path) == veri


def test_veri_bul_paket_yoksa_anlasilir_hata(tmp_path):
    with pytest.raises(FileNotFoundError, match="Add Input"):
        veri_bul(tmp_path)


def test_isleri_oku_sadece_filtreler_ve_bilinmeyeni_reddeder(tmp_path):
    veri = _paket(tmp_path)
    assert [i["id"] for i in isleri_oku(veri, ["S031"])] == ["S031"]
    with pytest.raises(ValueError, match="S999"):
        isleri_oku(veri, ["S999"])


def test_kirp_hedef_boyut_ve_ortadan_kirpar():
    g = Image.new("RGB", (2752, 1536))
    g.paste((255, 0, 0), (0, 0, 40, 1536))  # sol kenar şeridi kırpılmalı
    k = kirp(g, 768, 448)
    assert k.size == (768, 448)
    assert k.getpixel((0, 224))[0] < 50


def test_kirp_dar_gorselde_ustten_alttan_kirpar():
    assert kirp(Image.new("RGB", (1000, 1000)), 768, 448).size == (768, 448)


def test_gecerli_siyah_duz_ve_bos_kareleri_reddeder():
    assert gecerli(_kareler())
    assert not gecerli([Image.new("RGB", (32, 32))] * 9)  # siyah
    assert not gecerli([Image.new("RGB", (32, 32), (128, 128, 128))] * 9)  # düz gri
    assert not gecerli([])


def test_ayar_dogrula():
    Ayar().dogrula()
    with pytest.raises(ValueError, match="8k\\+1"):
        Ayar(kare=96).dogrula()
    with pytest.raises(ValueError, match="32"):
        Ayar(genislik=770).dogrula()


# ---------------------------------------------------------------- akış (sahte model)


def test_calistir_klipleri_ve_zipi_yazar(tmp_path):
    _paket(tmp_path / "girdi")
    cikti = tmp_path / "working" / "klipler"
    modlar = []

    def yukleyici(ayar, mod):
        modlar.append(mod)
        return object()

    rapor = calistir(tmp_path / "girdi", cikti, ayar=Ayar(kare=9), yukleyici=yukleyici, uretici=lambda *a: _kareler())
    assert modlar == ["hizli"]  # model bir kez yüklenir
    assert sorted(p.name for p in cikti.glob("*.mp4")) == ["S015.mp4", "S031.mp4"]
    assert sorted(zipfile.ZipFile(cikti.parent / "klipler.zip").namelist()) == ["S015.mp4", "S031.mp4"]
    assert all("tamam" in r for r in rapor)


def test_bozuk_cikti_guvenli_moda_gecer_ve_orada_kalir(tmp_path):
    _paket(tmp_path / "girdi")
    modlar = []

    def yukleyici(ayar, mod):
        modlar.append(mod)
        return mod

    def uretici(pipe, *a):
        return [Image.new("RGB", (32, 32))] * 9 if pipe == "hizli" else _kareler()

    rapor = calistir(tmp_path / "girdi", tmp_path / "w" / "klipler", ayar=Ayar(kare=9), yukleyici=yukleyici, uretici=uretici)
    assert modlar == ["hizli", "guvenli"]
    assert all("guvenli" in r for r in rapor)


def test_bellek_hatasi_guvenli_moda_gecer_guvenlide_de_olursa_klip_atlanir(tmp_path):
    _paket(tmp_path / "girdi")

    def uretici(pipe, gorsel, prompt, ayar):
        if prompt.startswith("S015"):
            raise RuntimeError("CUDA out of memory. Tried to allocate 2 GiB")
        return _kareler()

    rapor = calistir(tmp_path / "girdi", tmp_path / "w" / "klipler", ayar=Ayar(kare=9), yukleyici=lambda a, m: m, uretici=uretici)
    assert rapor[0].startswith("S015: BAŞARISIZ — GPU belleği yetmedi")
    assert rapor[1].startswith("S031: tamam")
    assert not (tmp_path / "w" / "klipler" / "S015.mp4").exists()


# ---------------------------------------------------------------- gerçek diffusers boru hattı (minik rastgele model)


def _minik_boru(ayar, mod):
    """diffusers'ın kendi testlerindeki minik LTX bileşenleri: API çağrısını uçtan uca doğrular."""
    import torch
    from diffusers import AutoencoderKLLTXVideo, FlowMatchEulerDiscreteScheduler, LTXConditionPipeline, LTXVideoTransformer3DModel
    from transformers import AutoConfig, AutoTokenizer, T5EncoderModel

    torch.manual_seed(0)
    transformer = LTXVideoTransformer3DModel(
        in_channels=8, out_channels=8, patch_size=1, patch_size_t=1, num_attention_heads=4,
        attention_head_dim=8, cross_attention_dim=32, num_layers=1, caption_channels=32,
    )
    vae = AutoencoderKLLTXVideo(
        in_channels=3, out_channels=3, latent_channels=8, block_out_channels=(8, 8, 8, 8),
        decoder_block_out_channels=(8, 8, 8, 8), layers_per_block=(1, 1, 1, 1, 1),
        decoder_layers_per_block=(1, 1, 1, 1, 1), spatio_temporal_scaling=(True, True, False, False),
        decoder_spatio_temporal_scaling=(True, True, False, False), decoder_inject_noise=(False,) * 5,
        upsample_residual=(False,) * 4, upsample_factor=(1,) * 4, timestep_conditioning=False,
        patch_size=1, patch_size_t=1, encoder_causal=True, decoder_causal=False,
    )
    vae.use_framewise_encoding = False
    vae.use_framewise_decoding = False
    config = AutoConfig.from_pretrained("hf-internal-testing/tiny-random-t5")
    pipe = LTXConditionPipeline(
        transformer=transformer, vae=vae, scheduler=FlowMatchEulerDiscreteScheduler(),
        text_encoder=T5EncoderModel(config).eval(), tokenizer=AutoTokenizer.from_pretrained("hf-internal-testing/tiny-random-t5"),
    )
    pipe.vae.enable_tiling()
    return pipe


def test_gercek_ltx_boru_hatti_ile_uctan_uca(tmp_path):
    _paket(tmp_path / "girdi", ids=("S015",))
    cikti = tmp_path / "w" / "klipler"
    ayar = Ayar(genislik=64, yukseklik=32, kare=9, adim=2)
    kareler = []

    def uretici(pipe, gorsel, prompt, a):
        sonuc = klip_uret.uret(pipe, gorsel, prompt, a)  # gerçek çağrı
        kareler.extend(sonuc)
        return _kareler()  # rastgele ağırlıklar anlamsız kare verir; akışın geri kalanı için geçerli kareler

    rapor = calistir(tmp_path / "girdi", cikti, ayar=ayar, yukleyici=_minik_boru, uretici=uretici)
    assert len(kareler) == 9
    assert kareler[0].size == (64, 32)
    assert rapor == [r for r in rapor if "tamam" in r]
    assert (cikti / "S015.mp4").stat().st_size > 0
