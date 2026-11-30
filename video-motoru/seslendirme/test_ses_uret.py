import json
import os
import subprocess
import zipfile
from pathlib import Path

import numpy as np
import pytest

import ses_uret
from ses_uret import ORNEKLEME, Ayar, calistir, kirp_sessizlik, makul, paketi_oku, veri_bul


def _paket(kok, metinler=("Kimse getirmiyor.", "Boozaaa! Bu kış o sesi taşıyan sensin."), referans=True):
    veri = kok / "datasets" / "kullanici" / "seslendirme-deneme"
    veri.mkdir(parents=True)
    if referans:
        (veri / "referans.wav").write_bytes(b"RIFF")
    parcalar = [{"no": f"{i + 1:02}", "metin": m, "chapter_sonu": i == len(metinler) - 1} for i, m in enumerate(metinler)]
    (veri / "parcalar.json").write_text(
        json.dumps({"bolum": "deneme", "dil": "tr", "referans": "referans.wav" if referans else None, "parcalar": parcalar}),
        encoding="utf-8",
    )
    return veri


def _ses(metin, hiz=13.0):
    """metne uygun uzunlukta, kenarlarında sessizlik olan sinüs."""
    n = int(len(metin) / hiz * ORNEKLEME)
    t = np.arange(n) / ORNEKLEME
    return np.concatenate([np.zeros(2400, np.float32), (0.3 * np.sin(2 * np.pi * 220 * t)).astype(np.float32), np.zeros(2400, np.float32)])


def _sure(mp3: Path) -> float:
    cikti = subprocess.run([ses_uret.ffmpeg_yolu(), "-i", str(mp3), "-f", "null", "-"], capture_output=True, text=True).stderr
    zaman = [s for s in cikti.split() if s.startswith("time=")][-1][5:]
    h, m, s = zaman.split(":")
    return int(h) * 3600 + int(m) * 60 + float(s)


# ---------------------------------------------------------------- yardımcılar


def test_veri_bul_ic_ice_klasorde_bulur(tmp_path):
    veri = _paket(tmp_path)
    assert veri_bul(tmp_path) == veri


def test_veri_bul_paket_yoksa_anlasilir_hata(tmp_path):
    with pytest.raises(FileNotFoundError, match="Add Input"):
        veri_bul(tmp_path)


def test_sadece_sayi_ya_da_metin_kabul_eder_bilinmeyeni_reddeder(tmp_path):
    veri = _paket(tmp_path)
    assert [p["no"] for p in paketi_oku(veri, [2])[1]] == ["02"]
    assert [p["no"] for p in paketi_oku(veri, ["1"])[1]] == ["01"]
    with pytest.raises(ValueError, match="09"):
        paketi_oku(veri, ["09"])


def test_makul_kesik_uzamis_ve_sessiz_sesi_reddeder():
    m = "Ses duvarlara çarpıp sokağın sonuna kadar gidiyor."
    assert makul(m, _ses(m))
    assert not makul(m, _ses(m, hiz=40))  # yarıda kesilmiş
    assert not makul(m, _ses(m, hiz=3))  # anlamsız uzamış
    assert not makul(m, np.zeros(ORNEKLEME, np.float32))
    assert not makul(m, np.array([], np.float32))


def test_kirp_sessizlik_kenarlari_alir_pay_birakir():
    s = _ses("abcdefghijklmnopqrstuvwxyz")
    k = kirp_sessizlik(s)
    assert k.size < s.size
    assert abs(k.size - (s.size - 4800 + int(0.16 * ORNEKLEME))) < 200


def test_ayar_dogrula():
    Ayar().dogrula()
    with pytest.raises(ValueError):
        Ayar(deneme=0).dogrula()
    with pytest.raises(ValueError):
        Ayar(cfg=1.5).dogrula()


# ---------------------------------------------------------------- akış (sahte model)


def test_calistir_mp3_zip_ve_chapter_sonu_sessizligi(tmp_path):
    _paket(tmp_path / "girdi")
    cikti = tmp_path / "working" / "ses"
    yuklenen = []

    def yukleyici(referans, ayar):
        yuklenen.append(referans.name)
        return "model"

    rapor = calistir(tmp_path / "girdi", cikti, ayar=Ayar(chapter_arasi=1.0), yukleyici=yukleyici, uretici=lambda m, metin, *a: _ses(metin))
    assert yuklenen == ["referans.wav"]  # model ve referans bir kez
    assert sorted(p.name for p in cikti.glob("*.mp3")) == ["01.mp3", "02.mp3"]
    assert sorted(zipfile.ZipFile(cikti.parent / "ses.zip").namelist()) == ["01.mp3", "02.mp3"]
    assert all("tamam" in r and "KONTROL" not in r for r in rapor)
    # 02 chapter sonu: konuşma + 1 sn sessizlik
    konusma = len("Boozaaa! Bu kış o sesi taşıyan sensin.") / 13.0
    assert _sure(cikti / "02.mp3") == pytest.approx(konusma + 0.16 + 1.0, abs=0.15)
    assert _sure(cikti / "01.mp3") == pytest.approx(len("Kimse getirmiyor.") / 13.0 + 0.16, abs=0.15)


def test_tutarsiz_sure_yeni_tohumla_yeniden_denenir(tmp_path):
    _paket(tmp_path / "girdi", metinler=("Ses duvarlara çarpıp sokağın sonuna kadar gidiyor.",))
    tohumlar = []

    def uretici(model, metin, dil, ayar, tohum):
        tohumlar.append(tohum)
        return _ses(metin, hiz=40 if len(tohumlar) == 1 else 13)

    rapor = calistir(tmp_path / "girdi", tmp_path / "w" / "ses", ayar=Ayar(tohum=7), yukleyici=lambda r, a: None, uretici=uretici)
    assert tohumlar == [7, 8]
    assert "KONTROL" not in rapor[0]


def test_hep_tutarsizsa_en_yakini_yazar_ve_uyarir(tmp_path):
    _paket(tmp_path / "girdi", metinler=("Ses duvarlara çarpıp sokağın sonuna kadar gidiyor.",), referans=False)
    hizlar = iter([40, 30, 60])
    rapor = calistir(tmp_path / "girdi", tmp_path / "w" / "ses", yukleyici=lambda r, a: r,
                     uretici=lambda m, metin, *a: _ses(metin, hiz=next(hizlar)))
    assert "KONTROL ET" in rapor[0]
    assert (tmp_path / "w" / "ses" / "01.mp3").exists()


def test_hata_parcayi_atlar_digerlerine_devam_eder(tmp_path):
    _paket(tmp_path / "girdi")

    def uretici(model, metin, *a):
        if metin.startswith("Kimse"):
            raise RuntimeError("bozuk")
        return _ses(metin)

    rapor = calistir(tmp_path / "girdi", tmp_path / "w" / "ses", ayar=Ayar(deneme=2), yukleyici=lambda r, a: None, uretici=uretici)
    assert rapor[0].startswith("01: BAŞARISIZ — RuntimeError: bozuk")
    assert rapor[1].startswith("02: tamam")


def test_vurgu_parcasi_yuksek_abartiyla_ve_uzun_sureye_izinle_uretilir(tmp_path):
    veri = _paket(tmp_path / "girdi", metinler=("Uzaktan, sokak sokak.", "Boozaaa!"))
    paket = json.loads((veri / "parcalar.json").read_text(encoding="utf-8"))
    paket["parcalar"][1]["vurgu"] = True
    (veri / "parcalar.json").write_text(json.dumps(paket), encoding="utf-8")
    kullanilan = []

    def uretici(model, metin, dil, ayar, tohum):
        kullanilan.append((metin, ayar.abarti, ayar.cfg))
        return _ses(metin, hiz=3.0 if metin == "Boozaaa!" else 13.0)  # nida ~2.7 sn

    rapor = calistir(tmp_path / "girdi", tmp_path / "w" / "ses", ayar=Ayar(abarti=0.8, cfg=0.15), yukleyici=lambda r, a: None, uretici=uretici)
    assert kullanilan == [("Uzaktan, sokak sokak.", 0.8, 0.15), ("Boozaaa!", Ayar().vurgu_abarti, Ayar().vurgu_cfg)]
    assert rapor[1].startswith("02: tamam (vurgu)") and "KONTROL" not in rapor[1]


def _vurgulu_paket(kok, metinler, vurgular):
    veri = _paket(kok, metinler=metinler)
    paket = json.loads((veri / "parcalar.json").read_text(encoding="utf-8"))
    for i in vurgular:
        paket["parcalar"][i]["vurgu"] = True
    (veri / "parcalar.json").write_text(json.dumps(paket), encoding="utf-8")


def test_vurgu_parcalari_sona_birakilir_rapor_sirasi_korunur(tmp_path):
    _vurgulu_paket(tmp_path / "girdi", ("Boozaaa!", "Uzaktan, sokak sokak.", "Kimse getirmiyor."), [0])
    sira = []

    def uretici(model, metin, *a):
        sira.append(metin)
        return _ses(metin, hiz=3.0 if metin == "Boozaaa!" else 13.0)

    rapor = calistir(tmp_path / "girdi", tmp_path / "w" / "ses", yukleyici=lambda r, a: None, uretici=uretici)
    assert sira == ["Uzaktan, sokak sokak.", "Kimse getirmiyor.", "Boozaaa!"]
    assert [r[:2] for r in rapor] == ["01", "02", "03"]


def test_cuda_hatasi_isi_durdurur_kalanlari_atlar_ve_yol_gosterir(tmp_path, capsys):
    _vurgulu_paket(tmp_path / "girdi", ("Uzaktan, sokak sokak.", "Kimse getirmiyor.", "Boozaaa!", "Bu kış o sesi taşıyan sensin."), [2])
    cagri = []

    def uretici(model, metin, *a):
        cagri.append(metin)
        if metin == "Kimse getirmiyor.":
            raise RuntimeError("CUDA error: device-side assert triggered")
        return _ses(metin)

    rapor = calistir(tmp_path / "girdi", tmp_path / "w" / "ses", ayar=Ayar(deneme=3), yukleyici=lambda r, a: None, uretici=uretici)
    assert cagri == ["Uzaktan, sokak sokak.", "Kimse getirmiyor."]  # yeniden deneme yok, sonrası denenmez
    assert rapor[0].startswith("01: tamam")
    assert rapor[1].startswith("02: BAŞARISIZ")
    assert "ATLANDI" in rapor[2] and "ATLANDI" in rapor[3]
    cikti = capsys.readouterr().out
    assert "yeniden başlat" in cikti.lower()
    assert 'SADECE = ["02", "03", "04"]' in cikti
    assert (tmp_path / "w" / "ses" / "01.mp3").exists()


# ---------------------------------------------------------------- gerçek model (yavaş; uv sync --group model gerekir)


@pytest.mark.skipif(not os.environ.get("GERCEK_MODEL"), reason="GERCEK_MODEL=1 ile çalışır (yavaş, CPU)")
def test_gercek_chatterbox_turkce(tmp_path):
    _paket(tmp_path / "girdi", metinler=("Kimse getirmiyor. Kimse seslenmiyor.",), referans=False)
    cikti = tmp_path / "w" / "ses"
    rapor = calistir(tmp_path / "girdi", cikti, ayar=Ayar(deneme=1))
    assert rapor[0].startswith("01: tamam")
    assert _sure(cikti / "01.mp3") > 1.0
