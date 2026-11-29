import numpy as np
import pytest
from PIL import Image

from derinlik import hedefler, isle


def test_isle_0_255_araliginda_ve_yakin_parlak():
    d = np.zeros((60, 100), np.float32)
    d[20:40, 40:60] = 10.0  # yakın kutu
    sonuc = isle(d)
    assert sonuc.dtype == np.uint8
    assert sonuc[30, 50] > 200
    assert sonuc[5, 5] < 30


def test_isle_yakin_nesneyi_genisletir():
    d = np.zeros((60, 200), np.float32)
    d[:, 100:] = 1.0
    sonuc = isle(d)
    # sınırın hemen solu (arka plan) yakın tarafa doğru yükselmiş olmalı
    assert sonuc[30, 99] > 127


def test_isle_aykiri_pikseller_olcegi_bozmaz():
    d = np.linspace(0, 1, 100 * 100, dtype=np.float32).reshape(100, 100)
    d[0, 0] = 1000.0
    assert isle(d)[99, 50] > 200


def _gorsel(yol):
    Image.new("RGB", (8, 8)).save(yol)


def test_hedefler_varsayilan_yalniz_sahne_gorselleri_ve_eksikler(tmp_path):
    g = tmp_path / "gorseller"
    (g / "derinlik").mkdir(parents=True)
    for ad in ["S001.jpg", "S002.png", "R01.jpg", "K01.jpg"]:
        _gorsel(g / ad)
    _gorsel(g / "derinlik" / "S002.png")
    assert [h[0].name for h in hedefler(tmp_path, [], False)] == ["S001.jpg"]
    assert [h[0].name for h in hedefler(tmp_path, [], True)] == ["S001.jpg", "S002.png"]


def test_hedefler_verilen_kimlik_yoksa_hata(tmp_path):
    (tmp_path / "gorseller").mkdir()
    with pytest.raises(SystemExit):
        hedefler(tmp_path, ["S999"], False)
