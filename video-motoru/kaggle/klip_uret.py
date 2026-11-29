"""Kaggle'da (ücretsiz T4/P100 GPU) LTX-Video ile görselden kısa klip üretir.

Bu dosya `npm run kaggle -- <bolum>` ile veri paketine konur; Kaggle notebook'u
(`klip-uret.ipynb`) onu içe aktarıp `calistir()` çağırır. Paket düzeni:

    klipler.json            {"bolum": ..., "klipler": [{"id", "gorsel", "prompt"}, ...]}
    gorseller/S015.jpg ...
    klip_uret.py

Çıktı: /kaggle/working/klipler/S015.mp4 ... ve hepsi bir arada /kaggle/working/klipler.zip

Model: Lightricks/LTX-Video-0.9.5 (2B, OpenRAIL-M — ticari kullanıma izin verir,
Ek A'daki kötüye kullanım yasakları geçerli). T4/P100 bf16 desteklemediği için önce
fp16 denenir; çıktı bozuk (NaN/siyah) ya da bellek yetmezse fp32 + sıralı CPU
boşaltmaya geçilir (yavaş ama güvenli).
"""

from __future__ import annotations

import gc
import json
import time
import traceback
import zipfile
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Callable

import numpy as np
from PIL import Image

NEGATIF = (
    "worst quality, inconsistent motion, blurry, jittery, distorted, morphing, flickering, "
    "photorealistic, 3d render, camera movement, zoom, text, letters, watermark"
)


@dataclass
class Ayar:
    model: str = "Lightricks/LTX-Video-0.9.5"
    genislik: int = 768  # 32'nin katı
    yukseklik: int = 448  # 32'nin katı; 768x448 ≈ 16:9
    kare: int = 97  # 8k+1 olmalı; 24 fps'te ~4 sn
    fps: int = 24
    adim: int = 40
    rehber: float = 3.0  # damıtılmamış model: 3–5 arası
    tohum: int = 42
    negatif: str = NEGATIF

    def dogrula(self) -> None:
        if self.genislik % 32 or self.yukseklik % 32:
            raise ValueError(f"genislik/yukseklik 32'nin katı olmalı: {self.genislik}x{self.yukseklik}")
        if (self.kare - 1) % 8:
            raise ValueError(f"kare 8k+1 olmalı (ör. 49, 97, 121): {self.kare}")


# ---------------------------------------------------------------- veri


def veri_bul(kok: str | Path = "/kaggle/input") -> Path:
    """Kaggle'ın dataset'i nereye bağladığından bağımsız olarak klipler.json'u bulur."""
    adaylar = sorted(Path(kok).rglob("klipler.json"))
    if not adaylar:
        raise FileNotFoundError(f"{kok} altında klipler.json yok — veri paketini notebook'a 'Add Input' ile ekledin mi?")
    if len(adaylar) > 1:
        print(f"UYARI: birden fazla klipler.json var, ilki kullanılıyor: {adaylar[0]}")
    return adaylar[0].parent


def isleri_oku(veri: Path, sadece: list[str] | None = None) -> list[dict]:
    isler = json.loads((veri / "klipler.json").read_text())["klipler"]
    if sadece:
        bilinmeyen = sorted(set(sadece) - {i["id"] for i in isler})
        if bilinmeyen:
            raise ValueError(f"pakette olmayan sahne: {', '.join(bilinmeyen)}")
        isler = [i for i in isler if i["id"] in sadece]
    return isler


def kirp(gorsel: Image.Image, en: int, boy: int) -> Image.Image:
    """Ortadan hedef en-boy oranına kırpar, sonra hedef boyuta indirir (gerilme olmaz)."""
    gorsel = gorsel.convert("RGB")
    hedef = en / boy
    g, y = gorsel.size
    if g / y > hedef:
        yeni = round(y * hedef)
        sol = (g - yeni) // 2
        gorsel = gorsel.crop((sol, 0, sol + yeni, y))
    else:
        yeni = round(g / hedef)
        ust = (y - yeni) // 2
        gorsel = gorsel.crop((0, ust, g, ust + yeni))
    return gorsel.resize((en, boy), Image.LANCZOS)


def gecerli(kareler: list[Image.Image]) -> bool:
    """fp16 taşması siyah/düz ya da NaN kareler üretir; bunu yakalar."""
    if not kareler:
        return False
    dizi = np.stack([np.asarray(k, dtype=np.float32) for k in kareler])
    if not np.isfinite(dizi).all():
        return False
    return float(dizi.mean()) > 3.0 and float(dizi.std()) > 2.0


# ---------------------------------------------------------------- model


def boru_yukle(ayar: Ayar, mod: str):
    """mod 'hizli': GPU'nun yerel yarım hassasiyeti + model boşaltma. 'guvenli': fp32 + sıralı boşaltma."""
    import torch
    from diffusers import LTXConditionPipeline

    gpu = torch.cuda.is_available()
    if mod == "hizli" and gpu:
        dtype = torch.bfloat16 if torch.cuda.get_device_capability()[0] >= 8 else torch.float16
    else:
        dtype = torch.float32
    print(f"Model yükleniyor: {ayar.model} ({mod}, {dtype}, {'GPU: ' + torch.cuda.get_device_name(0) if gpu else 'CPU'})")
    pipe = LTXConditionPipeline.from_pretrained(ayar.model, torch_dtype=dtype)
    pipe.vae.enable_tiling()
    if gpu:
        if mod == "hizli":
            pipe.enable_model_cpu_offload()
        else:
            pipe.enable_sequential_cpu_offload()
    return pipe


def uret(pipe, gorsel: Image.Image, prompt: str, ayar: Ayar) -> list[Image.Image]:
    import torch
    from diffusers.pipelines.ltx.pipeline_ltx_condition import LTXVideoCondition

    return pipe(
        conditions=[LTXVideoCondition(image=gorsel, frame_index=0)],
        prompt=prompt,
        negative_prompt=ayar.negatif,
        width=ayar.genislik,
        height=ayar.yukseklik,
        num_frames=ayar.kare,
        frame_rate=ayar.fps,
        num_inference_steps=ayar.adim,
        guidance_scale=ayar.rehber,
        decode_timestep=0.05,
        decode_noise_scale=0.025,
        image_cond_noise_scale=0.025,
        generator=torch.Generator("cpu").manual_seed(ayar.tohum),
        output_type="pil",
    ).frames[0]


def _bosalt(pipe) -> None:
    del pipe
    gc.collect()
    try:
        import torch

        if torch.cuda.is_available():
            torch.cuda.empty_cache()
    except ImportError:
        pass


def _bellek_hatasi(e: BaseException) -> bool:
    return "out of memory" in str(e).lower() or type(e).__name__ == "OutOfMemoryError"


# ---------------------------------------------------------------- akış


def calistir(
    kok: str | Path = "/kaggle/input",
    cikti: str | Path = "/kaggle/working/klipler",
    sadece: list[str] | None = None,
    ayar: Ayar | None = None,
    yukleyici: Callable = boru_yukle,
    uretici: Callable = uret,
) -> list[str]:
    from diffusers.utils import export_to_video

    ayar = ayar or Ayar()
    ayar.dogrula()
    veri = veri_bul(kok)
    isler = isleri_oku(veri, sadece)
    cikti = Path(cikti)
    cikti.mkdir(parents=True, exist_ok=True)
    print(f"{len(isler)} klip: {', '.join(i['id'] for i in isler)}")
    print("Ayarlar:", asdict(ayar))

    mod, pipe = "hizli", None
    rapor: list[str] = []
    for n, is_ in enumerate(isler, 1):
        gorsel = kirp(Image.open(veri / is_["gorsel"]), ayar.genislik, ayar.yukseklik)
        bas = time.time()
        kareler, hata = None, None
        while True:
            if pipe is None:
                pipe = yukleyici(ayar, mod)
            try:
                kareler = uretici(pipe, gorsel, is_["prompt"], ayar)
                hata = None if gecerli(kareler) else "çıktı bozuk (siyah/NaN kareler)"
            except Exception as e:  # noqa: BLE001 — tek klip hatası bütün işi durdurmasın
                hata = "GPU belleği yetmedi" if _bellek_hatasi(e) else f"{type(e).__name__}: {e}"
                if not _bellek_hatasi(e):
                    traceback.print_exc()
            if hata is None or mod == "guvenli":
                break
            print(f"  {is_['id']}: {hata} — güvenli moda (fp32) geçiliyor, bundan sonra daha yavaş")
            _bosalt(pipe)
            pipe, mod = None, "guvenli"

        sure = time.time() - bas
        if hata:
            satir = f"{is_['id']}: BAŞARISIZ — {hata} ({sure:.0f} sn)"
        else:
            export_to_video(kareler, str(cikti / f"{is_['id']}.mp4"), fps=ayar.fps)
            satir = f"{is_['id']}: tamam ({sure:.0f} sn, {mod})"
        rapor.append(satir)
        print(f"[{n}/{len(isler)}] {satir}")

    paket = cikti.parent / "klipler.zip"
    with zipfile.ZipFile(paket, "w") as z:
        for mp4 in sorted(cikti.glob("*.mp4")):
            z.write(mp4, mp4.name)
    (cikti.parent / "rapor.txt").write_text("\n".join(rapor) + "\n")
    print(f"\nBitti. İndir: {paket} (sağdaki Output panelinden)")
    return rapor
