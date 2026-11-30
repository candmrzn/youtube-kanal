from pathlib import Path
import pytest
from hizala import ses_dosyalari, normalize, hizala


def _dosyalar(tmp_path, adlar):
    for a in adlar:
        (tmp_path / a).write_bytes(b"")
    return tmp_path


def test_tek_dosya(tmp_path):
    assert ses_dosyalari(_dosyalar(tmp_path, ["anlatim.mp3"])) == [tmp_path / "anlatim.mp3"]


def test_parcali_sirali(tmp_path):
    assert ses_dosyalari(_dosyalar(tmp_path, ["02.mp3", "01.mp3", "_birlesik.wav"])) == [tmp_path / "01.mp3", tmp_path / "02.mp3"]


def test_ikisi_birden_hata(tmp_path):
    with pytest.raises(ValueError):
        ses_dosyalari(_dosyalar(tmp_path, ["anlatim.mp3", "01.mp3"]))


def test_bos_hata(tmp_path):
    with pytest.raises(FileNotFoundError):
        ses_dosyalari(tmp_path)


def test_normalize():
    assert normalize("£4") == "four"
    assert normalize("Hackney,") == "hackney"
    assert normalize("4:10") == "four ten"
    assert normalize("Fourteen.") == "fourteen"
    assert normalize("twenty-one") == "twenty one"
    assert normalize("21") == "twenty one"
    assert normalize("…") == ""


def _kelimeler(metin, bas=0.0, adim=0.5):
    out, t = [], bas
    for w in metin.split():
        out.append((w, t, t + adim * 0.8))
        t += adim
    return out


SAHNELER = [("S001", "Today your milk waits."), ("S002", "In 1962 it arrived early."), ("S003", "March in Hackney now.")]


def test_hizala_tam():
    k = _kelimeler("Today your milk waits. In 1962 it arrived early. March in Hackney now.")
    r = hizala(SAHNELER, k, 7.0)
    assert [s["id"] for s in r["sahneler"]] == ["S001", "S002", "S003"]
    assert r["sahneler"][0]["baslangic"] == 0.0
    assert r["sahneler"][1]["baslangic"] == pytest.approx(2.0)
    assert r["sahneler"][2]["baslangic"] == pytest.approx(4.5)  # S001=4, S002=5 kelime
    for a, b in zip(r["sahneler"], r["sahneler"][1:]):
        assert a["bitis"] == b["baslangic"]
    assert r["sahneler"][-1]["bitis"] == 7.0
    assert r["sure"] == 7.0
    assert r["uyarilar"] == []


def test_hizala_rakam_eslesir():
    sahneler = [("S001", "It is four ten."), ("S002", "You start the float.")]
    k = [("It", 0.0, 0.2), ("is", 0.3, 0.5), ("4:10.", 0.6, 1.2), ("You", 2.0, 2.2), ("start", 2.3, 2.6), ("the", 2.7, 2.8), ("float.", 2.9, 3.3)]
    r = hizala(sahneler, k, 4.0)
    assert r["sahneler"][1]["baslangic"] == pytest.approx(2.0)
    assert r["uyarilar"] == []


def test_hizala_eksik_sahne_interpolasyon():
    # S002 hiç okunmamış: S001 (4 kelime) 0-2 sn, S003 4. sn'de başlıyor
    k = _kelimeler("Today your milk waits.") + _kelimeler("March in Hackney now.", bas=4.0)
    r = hizala(SAHNELER, k, 6.0)
    b = r["sahneler"][1]["baslangic"]
    # önceki sahnenin son kelimesi 1.9 sn'de bitiyor; tahmin ondan sonra ve S003'ten önce olmalı
    assert 1.9 <= b < 4.0
    assert r["uyarilar"]
    assert "S002" in r["uyarilar"][0]


def test_monoton():
    k = _kelimeler("Today your milk waits. In 1962 it arrived early. March in Hackney now.")
    k[4] = ("In", 9.0, 9.2)  # bozuk zaman
    r = hizala(SAHNELER, k, 10.0)
    bas = [s["baslangic"] for s in r["sahneler"]]
    assert bas == sorted(bas)
    assert all(s["bitis"] > s["baslangic"] for s in r["sahneler"])


def test_parcalar_sayisal_sirali(tmp_path):
    assert [p.name for p in ses_dosyalari(_dosyalar(tmp_path, ["1.mp3", "10.mp3", "2.mp3"]))] == ["1.mp3", "2.mp3", "10.mp3"]


def test_normalize_turkce_harfler():
    assert normalize("İSTANBUL'da", "tr") == "istanbulda"
    assert normalize("İstanbul’da", "tr") == "istanbulda"
    assert normalize("ILIK", "tr") == "ılık"
    assert normalize("Boozaaa!", "tr") == "boozaaa"
    assert normalize("Şişe,", "tr") == "şişe"


def test_normalize_turkce_sayilar():
    assert normalize("1965", "tr") == "bin dokuz yüz altmış beş"
    assert normalize("40", "tr") == "kırk"
    assert normalize("100", "tr") == "yüz"
    assert normalize("1000", "tr") == "bin"
    assert normalize("2.500", "tr") == "iki bin beş yüz"
    assert normalize("0", "tr") == "sıfır"
    assert normalize("60'larda", "tr") == "altmışlarda"
    assert normalize("1960’lar", "tr") == "bin dokuz yüz altmışlar"


def test_normalize_ingilizce_degismedi():
    assert normalize("Hello", "en") == "hello"
    assert normalize("Ilk") == "ilk"


def test_hizala_turkce():
    sahneler = [("S001", "Yıl bin dokuz yüz altmış beş."), ("S002", "İstanbul'da kış gecesi. Boozaaa!")]
    kelimeler = _kelimeler("Yıl 1965. İstanbul’da kış gecesi. Boozaaa!")
    z = hizala(sahneler, kelimeler, 10.0, "tr")
    assert z["uyarilar"] == []
    assert z["sahneler"][1]["baslangic"] == pytest.approx(1.0)


def test_parcali_wav_da_kabul_edilir(tmp_path):
    d = _dosyalar(tmp_path, ["02.wav", "01.wav", "_birlesik.wav"])
    assert ses_dosyalari(d) == [tmp_path / "01.wav", tmp_path / "02.wav"]


def test_ses_basi_sessizlikten_sonraki_ilk_sesi_bulur():
    import numpy as np
    from hizala import ses_basi
    sr = 16000
    ses = np.zeros(3 * sr, np.float32)
    ses[int(0.2 * sr):int(0.8 * sr)] = 0.02  # önceki cümlenin kuyruğu (sessizliğe sayılmaz, aralık dışında)
    t = np.arange(int(0.5 * sr)) / sr
    ses[int(1.5 * sr):int(2.0 * sr)] = 0.5 * np.sin(2 * np.pi * 300 * t)
    assert ses_basi(ses, sr, 1.0, 3.0) == pytest.approx(1.5, abs=0.03)
    assert ses_basi(np.zeros(sr, np.float32), sr, 0.0, 1.0) is None


def test_eslesmeyen_sahne_ses_basindan_baslar():
    sahneler = [("S001", "Derin bir nefes alıyor."), ("S002", "Boozaaa!"), ("S003", "Ses sokağa yayılıyor.")]
    k = _kelimeler("Derin bir nefes alıyor.") + _kelimeler("Ses sokağa yayılıyor.", bas=4.0)
    z = hizala(sahneler, k, 6.0, "tr", ses_basi_bul=lambda a, b: 2.6)
    assert z["sahneler"][1]["baslangic"] == pytest.approx(2.6)
    assert z["sahneler"][2]["baslangic"] == pytest.approx(4.0)


def test_ses_basi_onceki_cumlenin_kuyrugunu_atlar():
    import numpy as np
    from hizala import ses_basi
    sr = 16000
    t = lambda sn: np.arange(int(sn * sr)) / sr
    ses = np.zeros(4 * sr, np.float32)
    ses[0:int(1.3 * sr)] = 0.3 * np.sin(2 * np.pi * 200 * t(1.3))  # önceki cümle 1.3 sn'de bitiyor
    ses[int(1.6 * sr):int(2.4 * sr)] = 0.5 * np.sin(2 * np.pi * 300 * t(0.8))  # nida 1.6'da başlıyor
    assert ses_basi(ses, sr, 1.0, 3.0) == pytest.approx(1.6, abs=0.03)
