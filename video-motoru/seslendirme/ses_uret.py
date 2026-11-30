"""Kaggle'da (ücretsiz T4/P100 GPU) Chatterbox Multilingual ile anlatım parçalarını seslendirir.

Bu dosya `npm run seslendirme -- <bolum>` ile veri paketine konur; Kaggle notebook'u
(`ses-uret.ipynb`) onu içe aktarıp `calistir()` çağırır. Paket düzeni:

    parcalar.json   {"bolum": ..., "dil": "tr", "referans": "referans.wav" | null,
                     "parcalar": [{"no": "01", "metin": ..., "chapter_sonu": bool, "vurgu"?: true}, ...]}
                    vurgu: nida/bağırış gibi kısa, yüksek duyguyla okunacak parça
    referans.wav    taklit edilecek ses (5–10 sn, temiz, tek konuşmacı) — isteğe bağlı
    ses_uret.py

Çıktı: /kaggle/working/ses/01.mp3, 02.mp3 ... ve hepsi bir arada /kaggle/working/ses.zip
Bu dosyalar bölümün `ses/` klasörüne açılır; hizalama ve kurgu onları sırayla birleştirir.

Model: ResembleAI/chatterbox (Multilingual, 23 dil, MIT lisansı). Çıktıya duyulmayan bir
filigran (Perth) ekler.
"""

from __future__ import annotations

import json
import shutil
import subprocess
import time
import traceback
import zipfile
from dataclasses import asdict, dataclass, replace
from pathlib import Path
from typing import Callable

import numpy as np

ORNEKLEME = 24000  # Chatterbox çıkış örnekleme hızı


@dataclass
class Ayar:
    abarti: float = 0.5  # exaggeration: 0.5 sakin anlatım, 0.7+ daha dramatik
    cfg: float = 0.3  # cfg_weight: düşük = daha ağır, düşünceli tempo; referans başka dildeyse 0
    sicaklik: float = 0.8  # temperature
    tohum: int = 42
    deneme: int = 3  # süresi tutarsız çıkan parça en fazla bu kadar kez yeniden üretilir
    chapter_arasi: float = 0.8  # chapter sonu parçanın sonuna eklenen sessizlik (sn)
    kbps: int = 192
    vurgu_abarti: float = 0.9  # vurgu parçaları (nidalar); 1.3/0.2 Kaggle T4'te CUDA hatası verdi
    vurgu_cfg: float = 0.35  # vurgu parçalarında uzatarak okusun diye biraz düşük

    def dogrula(self) -> None:
        if self.deneme < 1:
            raise ValueError("deneme en az 1 olmalı")
        if not 0 <= self.cfg <= 1:
            raise ValueError(f"cfg 0–1 arası olmalı: {self.cfg}")


# ---------------------------------------------------------------- veri


def veri_bul(kok: str | Path = "/kaggle/input") -> Path:
    """Kaggle'ın dataset'i nereye bağladığından bağımsız olarak parcalar.json'u bulur."""
    adaylar = sorted(Path(kok).rglob("parcalar.json"))
    if not adaylar:
        raise FileNotFoundError(f"{kok} altında parcalar.json yok — veri paketini notebook'a 'Add Input' ile ekledin mi?")
    if len(adaylar) > 1:
        print(f"UYARI: birden fazla parcalar.json var, ilki kullanılıyor: {adaylar[0]}")
    return adaylar[0].parent


def paketi_oku(veri: Path, sadece: list[str] | None = None) -> tuple[dict, list[dict]]:
    paket = json.loads((veri / "parcalar.json").read_text(encoding="utf-8"))
    parcalar = paket["parcalar"]
    if sadece:
        sadece = [f"{int(s):02}" if str(s).isdigit() else str(s) for s in sadece]
        bilinmeyen = sorted(set(sadece) - {p["no"] for p in parcalar})
        if bilinmeyen:
            raise ValueError(f"pakette olmayan parça: {', '.join(bilinmeyen)}")
        parcalar = [p for p in parcalar if p["no"] in sadece]
    return paket, parcalar


# ---------------------------------------------------------------- kalite


def karakter_hizi(metin: str, sure: float) -> float:
    return len(metin) / sure if sure > 0 else float("inf")


# karakter/sn: (alt sınır, üst sınır, hedef)
TEMPO = {False: (6.0, 24.0, 13.0), True: (1.0, 24.0, 3.0)}


def makul(metin: str, ses: np.ndarray, sr: int = ORNEKLEME, vurgu: bool = False) -> bool:
    """Chatterbox bazen metni yarıda keser ya da uzatıp anlamsız ses ekler. Anlatım
    temposu saniyede ~10–18 karakterdir; 6–24 dışı neredeyse her zaman bozuk çıktıdır.
    Vurgu parçası (ör. "Boozaaa!") uzatılarak okunur, alt sınır çok daha düşüktür."""
    if ses.size == 0 or not np.isfinite(ses).all() or float(np.abs(ses).max()) < 1e-3:
        return False
    alt, ust, _ = TEMPO[vurgu]
    return alt <= karakter_hizi(metin, ses.size / sr) <= ust


def _sapma(metin: str, ses: np.ndarray, sr: int, vurgu: bool = False) -> float:
    return abs(karakter_hizi(metin, ses.size / sr) - TEMPO[vurgu][2])


def parca_ayari(parca: dict, ayar: Ayar) -> Ayar:
    return replace(ayar, abarti=ayar.vurgu_abarti, cfg=ayar.vurgu_cfg) if parca.get("vurgu") else ayar


def kirp_sessizlik(ses: np.ndarray, sr: int = ORNEKLEME, esik: float = 0.01, pay: float = 0.08) -> np.ndarray:
    """Baştaki/sondaki sessizliği kırpar, doğal kalsın diye `pay` saniye bırakır."""
    yuksek = np.flatnonzero(np.abs(ses) > esik)
    if yuksek.size == 0:
        return ses
    p = int(pay * sr)
    return ses[max(0, yuksek[0] - p) : min(ses.size, yuksek[-1] + p)]


# ---------------------------------------------------------------- ses dosyası


def ffmpeg_yolu() -> str:
    if yol := shutil.which("ffmpeg"):
        return yol
    import imageio_ffmpeg

    return imageio_ffmpeg.get_ffmpeg_exe()


def mp3_yaz(ses: np.ndarray, yol: Path, sr: int = ORNEKLEME, kbps: int = 192) -> None:
    ses = np.clip(ses.astype(np.float32), -1.0, 1.0)
    komut = [ffmpeg_yolu(), "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-",
             "-codec:a", "libmp3lame", "-b:a", f"{kbps}k", str(yol)]
    subprocess.run(komut, input=ses.tobytes(), check=True)


# ---------------------------------------------------------------- model


def model_yukle(referans: Path | None, ayar: Ayar):
    import torch
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS

    cihaz = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Model yükleniyor: Chatterbox Multilingual ({'GPU: ' + torch.cuda.get_device_name(0) if cihaz == 'cuda' else 'CPU — yavaş olur'})")
    model = ChatterboxMultilingualTTS.from_pretrained(device=cihaz)
    if referans:
        print(f"Referans ses: {referans.name}")
        model.prepare_conditionals(str(referans), exaggeration=ayar.abarti)
    else:
        print("UYARI: referans ses yok — modelin yerleşik (İngilizce) sesi kullanılıyor, Türkçede aksan olur")
    return model


def uret(model, metin: str, dil: str, ayar: Ayar, tohum: int) -> np.ndarray:
    import torch

    torch.manual_seed(tohum)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(tohum)
    wav = model.generate(metin, language_id=dil, exaggeration=ayar.abarti, cfg_weight=ayar.cfg, temperature=ayar.sicaklik)
    return wav.squeeze(0).detach().cpu().numpy().astype(np.float32)


# ---------------------------------------------------------------- akış


def calistir(
    kok: str | Path = "/kaggle/input",
    cikti: str | Path = "/kaggle/working/ses",
    sadece: list[str] | None = None,
    ayar: Ayar | None = None,
    yukleyici: Callable = model_yukle,
    uretici: Callable = uret,
) -> list[str]:
    ayar = ayar or Ayar()
    ayar.dogrula()
    veri = veri_bul(kok)
    paket, parcalar = paketi_oku(veri, sadece)
    dil = paket.get("dil", "en")
    referans = veri / paket["referans"] if paket.get("referans") else None
    cikti = Path(cikti)
    cikti.mkdir(parents=True, exist_ok=True)
    print(f"{paket['bolum']} · dil {dil} · {len(parcalar)} parça: {', '.join(p['no'] for p in parcalar)}")
    print("Ayarlar:", asdict(ayar))

    model = yukleyici(referans, ayar)
    rapor_no: dict[str, str] = {}
    # vurgu (nida) parçaları en riskli olanlar: önce düz anlatım bitsin
    sirali = [p for p in parcalar if not p.get("vurgu")] + [p for p in parcalar if p.get("vurgu")]
    cuda_bozuk = False
    for n, p in enumerate(sirali, 1):
        if cuda_bozuk:
            rapor_no[p["no"]] = f"{p['no']}: ATLANDI — GPU hatasından sonra denenmedi"
            continue
        bas = time.time()
        vurgu, pa = bool(p.get("vurgu")), parca_ayari(p, ayar)
        en_iyi, hata = None, None
        for d in range(ayar.deneme):
            try:
                ses = kirp_sessizlik(uretici(model, p["metin"], dil, pa, ayar.tohum + d))
            except Exception as e:  # noqa: BLE001 — tek parça hatası bütün işi durdurmasın
                hata = f"{type(e).__name__}: {e}"
                traceback.print_exc()
                if "CUDA error" in str(e):  # GPU bağlamı bozuldu; oturum yeniden başlamadan hiçbir parça üretilemez
                    cuda_bozuk = True
                    break
                continue
            if en_iyi is None or _sapma(p["metin"], ses, ORNEKLEME, vurgu) < _sapma(p["metin"], en_iyi, ORNEKLEME, vurgu):
                en_iyi = ses
            if makul(p["metin"], ses, vurgu=vurgu):
                break
            print(f"  {p['no']}: süre tutarsız ({karakter_hizi(p['metin'], ses.size / ORNEKLEME):.1f} karakter/sn), yeniden deneniyor")
        sure = time.time() - bas
        if en_iyi is None:
            satir = f"{p['no']}: BAŞARISIZ — {hata} ({sure:.0f} sn)"
        else:
            uyari = "" if makul(p["metin"], en_iyi, vurgu=vurgu) else " · KONTROL ET: süre metinle uyuşmuyor, dinle"
            if p.get("chapter_sonu"):
                en_iyi = np.concatenate([en_iyi, np.zeros(int(ayar.chapter_arasi * ORNEKLEME), np.float32)])
            mp3_yaz(en_iyi, cikti / f"{p['no']}.mp3", kbps=ayar.kbps)
            satir = f"{p['no']}: tamam{' (vurgu)' if vurgu else ''} ({en_iyi.size / ORNEKLEME:.1f} sn ses, {sure:.0f} sn sürdü){uyari}"
        rapor_no[p["no"]] = satir
        print(f"[{n}/{len(parcalar)}] {satir}")

    rapor = [rapor_no[p["no"]] for p in parcalar]
    if cuda_bozuk:
        kalan = [p["no"] for p in parcalar if not rapor_no[p["no"]].split(": ", 1)[1].startswith("tamam")]
        print("\nGPU HATASI: çekirdek bozuldu. Menüden Run → Restart & clear cell outputs ile çekirdeği yeniden başlat")
        print("(session'ı durdurma; /kaggle/working'deki mp3'ler silinir). Sonra Ayarlar hücresinde şunu yazıp Run All:")
        print("    SADECE = [" + ", ".join(f'"{k}"' for k in kalan) + "]")

    zip_yolu = cikti.parent / "ses.zip"
    with zipfile.ZipFile(zip_yolu, "w") as z:
        for mp3 in sorted(cikti.glob("*.mp3")):
            z.write(mp3, mp3.name)
    (cikti.parent / "rapor.txt").write_text("\n".join(rapor) + "\n", encoding="utf-8")
    print(f"\nBitti. İndir: {zip_yolu} (sağdaki Output panelinden)")
    return rapor
