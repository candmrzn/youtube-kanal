"""Anlatım sesini sahnelere hizalar.

Kullanım: uv run python hizala.py <bolum-klasoru>
Çıktı: <bolum>/zamanlama.json, <bolum>/altyazi.srt, <bolum>/ses/_birlesik.wav
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import wave
from difflib import SequenceMatcher
from pathlib import Path

SESSIZLIK_SN = 0.4
ORNEK_HIZI = 48000
SRT_SATIR = 42

_BIRLER = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_ONLAR = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def _sayi_kelime(n: int) -> str:
    if n < 20:
        return _BIRLER[n]
    if n == 100:
        return "one hundred"
    on, bir = divmod(n, 10)
    return _ONLAR[on] + ("" if bir == 0 else " " + _BIRLER[bir])


_TR_BIRLER = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"]
_TR_ONLAR = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"]


def _tr_yuzler(n: int) -> list[str]:
    y, kalan = divmod(n, 100)
    o, b = divmod(kalan, 10)
    out = []
    if y:
        out += ([] if y == 1 else [_TR_BIRLER[y]]) + ["yüz"]
    if o:
        out.append(_TR_ONLAR[o])
    if b:
        out.append(_TR_BIRLER[b])
    return out


def _tr_sayi(n: int) -> str:
    """0–999999 arası sayıyı Türkçe yazıya çevirir ("bir yüz"/"bir bin" denmez)."""
    if n == 0:
        return "sıfır"
    binler, kalan = divmod(n, 1000)
    out = []
    if binler:
        out += ([] if binler == 1 else _tr_yuzler(binler)) + ["bin"]
    return " ".join(out + _tr_yuzler(kalan))


def _kucult(k: str, dil: str) -> str:
    if dil == "tr":
        k = k.replace("İ", "i").replace("I", "ı")
    return k.lower()


def normalize(kelime: str, dil: str = "en") -> str:
    """Hizalama için kelimeyi sadeleştirir. Birden fazla kelime dönebilir (boşlukla)."""
    k = _kucult(kelime, dil).replace("-", " ").replace(":", " ").replace("’", "'").replace("‘", "'")
    if dil == "tr":
        k = k.replace("'", "")  # Türkçede kesme işareti yazımı tutarsız: iki tarafta da kaldır
    parcalar = []
    for p in k.split():
        p = re.sub(r"[^\w']", "", p).strip("'")
        if not p:
            continue
        ekli = re.fullmatch(r"(\d+)(\D+)", p)
        if dil == "tr" and ekli and int(ekli.group(1)) < 1_000_000:
            p = _tr_sayi(int(ekli.group(1))) + ekli.group(2)  # 60larda → altmışlarda
        elif p.isdigit():
            if dil == "tr" and int(p) < 1_000_000:
                p = _tr_sayi(int(p))
            elif dil != "tr" and int(p) <= 100:
                p = _sayi_kelime(int(p))
        parcalar.append(p)
    return " ".join(parcalar)


def ses_dosyalari(ses_klasoru: Path) -> list[Path]:
    tek = ses_klasoru / "anlatim.mp3"
    parcalar = sorted((p for p in ses_klasoru.iterdir() if p.suffix in (".mp3", ".wav") and re.fullmatch(r"\d+", p.stem)), key=lambda p: int(p.stem))
    if tek.exists() and parcalar:
        raise ValueError(f"{ses_klasoru}: hem anlatim.mp3 hem parça dosyaları var; birini kaldır")
    if tek.exists():
        return [tek]
    if parcalar:
        return parcalar
    raise FileNotFoundError(f"{ses_klasoru}: anlatim.mp3 ya da 01.mp3/01.wav, 02… bulunamadı")


def _tokenlar(kelimeler, dil="en"):
    for k in kelimeler:
        for t in normalize(k, dil).split():
            yield t


def _lis(degerler: list[tuple[int, float]]) -> set[int]:
    """(sahne_idx, zaman) listesinde zamanı kesin artan en uzun alt dizinin sahne indeksleri."""
    n = len(degerler)
    if n == 0:
        return set()
    uzunluk, onceki = [1] * n, [-1] * n
    for i in range(n):
        for j in range(i):
            if degerler[j][1] < degerler[i][1] and uzunluk[j] + 1 > uzunluk[i]:
                uzunluk[i], onceki[i] = uzunluk[j] + 1, j
    i = max(range(n), key=lambda x: uzunluk[x])
    sonuc = set()
    while i != -1:
        sonuc.add(degerler[i][0])
        i = onceki[i]
    return sonuc


def ses_basi(ses, sr: int, bas: float, bit: float, esik_db: float = -30.0, pencere: float = 0.02) -> float | None:
    """[bas, bit) aralığında sesin (tepe düzeyine göre esik_db üstü) ilk başladığı an; yoksa None."""
    import numpy as np

    n = max(1, int(pencere * sr))
    k = len(ses) // n
    if k == 0:
        return None
    rms = np.sqrt(np.mean(ses[: k * n].reshape(k, n).astype(np.float64) ** 2, axis=1))
    tepe = rms.max()
    if tepe <= 0:
        return None
    esik = tepe * 10 ** (esik_db / 20)
    i0, i1 = int(bas * sr) // n, min(k, int(np.ceil(bit * sr / n)))
    gerekli = max(1, int(0.1 / pencere))  # önceki cümlenin kuyruğunu atla: önce ≥0.1 sn sessizlik
    sessiz = gerekli if (i0 == 0 or rms[i0 - 1] <= esik) and rms[i0] <= esik else 0
    for i in range(i0, i1):
        if rms[i] <= esik:
            sessiz += 1
        elif sessiz >= gerekli:
            return round(i * n / sr, 3)
        else:
            sessiz = 0
    return None


def hizala(sahneler: list[tuple[str, str]], kelimeler: list[tuple[str, float, float]], sure: float, dil: str = "en", ses_basi_bul=None) -> dict:
    """ses_basi_bul(a, b): eşleşmeyen sahne için [a, b) aralığında sesin başladığı an (ör. nidadan önceki nefes/sessizlik atlanır)."""
    s_tok: list[tuple[str, int]] = []
    sayilar = []
    for i, (_, metin) in enumerate(sahneler):
        toks = list(_tokenlar(metin.split(), dil))
        sayilar.append(max(len(toks), 1))
        s_tok += [(t, i) for t in toks]
    t_tok: list[tuple[str, float, float]] = []
    for w, bas, bit in kelimeler:
        t_tok += [(t, bas, bit) for t in normalize(w, dil).split()]

    sm = SequenceMatcher(None, [t for t, _ in s_tok], [x[0] for x in t_tok], autojunk=False)
    ilk_eslesme: dict[int, float] = {}
    sahne_ici_sira: dict[int, int] = {}
    son_bitis: dict[int, float] = {}
    for blok in sm.get_matching_blocks():
        for k in range(blok.size):
            sidx = s_tok[blok.a + k][1]
            son_bitis[sidx] = t_tok[blok.b + k][2]
            if sidx not in ilk_eslesme:
                ilk_eslesme[sidx] = t_tok[blok.b + k][1]
                sahne_ici_sira[sidx] = sum(1 for _, j in s_tok[: blok.a + k] if j == sidx)

    # sahne içindeki ilk kelime eşleşmediyse geriye doğru tahmini kaydır
    adaylar = sorted((i, max(0.0, t - 0.33 * sahne_ici_sira[i])) for i, t in ilk_eslesme.items())
    guvenilir = _lis(adaylar)
    baslangic: dict[int, float] = {i: t for i, t in adaylar if i in guvenilir}
    baslangic[0] = 0.0

    uyarilar = []
    n = len(sahneler)
    i = 0
    while i < n:
        if i in baslangic:
            i += 1
            continue
        j = i
        while j < n and j not in baslangic:
            j += 1
        onceki = i - 1
        q = baslangic[j] if j < n else sure
        if onceki in guvenilir and baslangic[onceki] < son_bitis.get(onceki, -1) < q:
            # önceki sahnenin son okunan kelimesinden sonra, yalnız eksik sahneler arasında paylaştır
            p, toplam, birikim = son_bitis[onceki], sum(sayilar[i:j]), 0
            if ses_basi_bul:  # Whisper'ın yazamadığı nida gibi sahneler sessizlikten sonra gerçek sesle başlasın
                t = ses_basi_bul(p, q)
                if t is not None and p <= t < q:
                    p = t
        else:
            p = baslangic[onceki]
            toplam, birikim = sum(sayilar[onceki:j]), sayilar[onceki]
        for m in range(i, j):
            baslangic[m] = p + (q - p) * birikim / toplam
            birikim += sayilar[m]
            uyarilar.append(f"{sahneler[m][0]}: anlatımla eşleşme bulunamadı, zaman tahmin edildi")
        i = j

    sonuc = []
    for m, (sid, _) in enumerate(sahneler):
        bas = round(baslangic[m], 3)
        bit = round(baslangic[m + 1], 3) if m + 1 < n else round(sure, 3)
        sonuc.append({"id": sid, "baslangic": bas, "bitis": bit})
    return {"sure": round(sure, 3), "sahneler": sonuc, "uyarilar": uyarilar}


# --- ses ve whisper -------------------------------------------------------

def _ffmpeg() -> str:
    import imageio_ffmpeg

    return imageio_ffmpeg.get_ffmpeg_exe()


def sesleri_birlestir(dosyalar: list[Path], hedef: Path) -> float:
    ff = _ffmpeg()
    gecici = []
    for d in dosyalar:
        g = hedef.with_name(f"_{d.stem}.tmp.wav")
        subprocess.run([ff, "-loglevel", "error", "-y", "-i", str(d), "-ac", "1", "-ar", str(ORNEK_HIZI), "-sample_fmt", "s16", str(g)], check=True)
        gecici.append(g)
    sessizlik = b"\x00\x00" * int(ORNEK_HIZI * SESSIZLIK_SN)
    with wave.open(str(hedef), "wb") as cikis:
        cikis.setnchannels(1)
        cikis.setsampwidth(2)
        cikis.setframerate(ORNEK_HIZI)
        for k, g in enumerate(gecici):
            with wave.open(str(g), "rb") as w:
                cikis.writeframes(w.readframes(w.getnframes()))
            if k < len(gecici) - 1:
                cikis.writeframes(sessizlik)
            g.unlink()
    with wave.open(str(hedef), "rb") as w:
        return w.getnframes() / w.getframerate()


def _ses_oku(wav: Path):
    """Sesi ffmpeg ile 16 kHz mono float olarak okur (PyAV sürüm uyumsuzluklarından kaçınmak için)."""
    import numpy as np

    ham = subprocess.run(
        [_ffmpeg(), "-loglevel", "error", "-i", str(wav), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(ham, dtype=np.float32)


def transkript(wav: Path, dil: str = "en") -> list[tuple[str, float, float]]:
    from faster_whisper import WhisperModel

    ses = _ses_oku(wav)
    model = WhisperModel("small.en" if dil == "en" else "small", device="cpu", compute_type="int8")
    parcalar, _ = model.transcribe(ses, word_timestamps=True, language=dil)
    return [(w.word.strip(), w.start, w.end) for p in parcalar for w in (p.words or [])]


def _sure_bicim(t: float) -> str:
    ms = int(round(t * 1000))
    s, ms = divmod(ms, 1000)
    d, s = divmod(s, 60)
    sa, d = divmod(d, 60)
    return f"{sa:02}:{d:02}:{s:02},{ms:03}"


def _sar(metin: str) -> str:
    if len(metin) <= SRT_SATIR:
        return metin
    orta = len(metin) // 2
    bosluklar = [i for i, c in enumerate(metin) if c == " "]
    if not bosluklar:
        return metin
    k = min(bosluklar, key=lambda i: abs(i - orta))
    return metin[:k] + "\n" + metin[k + 1 :]


def srt(sahneler: list[tuple[str, str]], zamanlama: dict) -> str:
    satirlar = []
    for n, ((_, metin), z) in enumerate(zip(sahneler, zamanlama["sahneler"]), 1):
        satirlar.append(f"{n}\n{_sure_bicim(z['baslangic'])} --> {_sure_bicim(z['bitis'])}\n{_sar(metin)}\n")
    return "\n".join(satirlar)


def main(klasor: Path) -> None:
    bolum = json.loads((klasor / "sahneler.json").read_text(encoding="utf-8"))
    sahneler = [(s["id"], s["anlatim"]) for s in bolum["sahneler"]]
    wav = klasor / "ses" / "_birlesik.wav"
    sure = sesleri_birlestir(ses_dosyalari(klasor / "ses"), wav)
    print(f"Ses birleştirildi: {sure:.1f} sn. Whisper ({bolum.get('dil', 'en')}) çalışıyor…", flush=True)
    dil = bolum.get("dil", "en")
    ses16 = _ses_oku(wav)
    z = hizala(sahneler, transkript(wav, dil), sure, dil, ses_basi_bul=lambda a, b: ses_basi(ses16, 16000, a, b))
    (klasor / "zamanlama.json").write_text(json.dumps(z, ensure_ascii=False, indent=2), encoding="utf-8")
    (klasor / "altyazi.srt").write_text(srt(sahneler, z), encoding="utf-8")
    print(f"{len(z['sahneler'])} sahne zamanlandı, {len(z['uyarilar'])} uyarı.")
    for u in z["uyarilar"]:
        print("  uyarı:", u)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Kullanım: uv run python hizala.py <bolum-klasoru>")
    main(Path(sys.argv[1]).resolve())
