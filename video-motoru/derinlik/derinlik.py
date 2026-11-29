"""Sahne görselleri için derinlik haritası üretir (Depth Anything V2 Small).

Kullanım:
    uv run python derinlik.py <bolum-klasoru> [S005 S036 ...] [--yeniden]

Çıktı: <bolum>/gorseller/derinlik/<kimlik>.png — 8 bit gri, 255 = yakın, 0 = uzak.
Kimlik verilmezse derinlik haritası olmayan bütün S*** görselleri işlenir.
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

MODEL = "depth-anything/Depth-Anything-V2-Small-hf"
CIKTI_GENISLIK = 1376  # derinlik haritası için yeterli; shader UV ile örnekler
UZANTILAR = (".png", ".jpg", ".jpeg", ".webp")


def isle(derinlik: np.ndarray) -> np.ndarray:
    """Ham ters-derinliği (büyük = yakın) 0–255'e çevirir.

    - %1–%99 aralığına normalleştirir (aykırı pikseller ölçeği bozmasın).
    - Yakın nesneleri biraz genişletir (max filtre): kenarlarda arka plan
      öne yapışıp "yırtılma" yapmasın diye.
    - Hafif bulanıklaştırır: yer değiştirme yumuşak geçsin.
    """
    d = derinlik.astype(np.float32)
    alt, ust = np.percentile(d, [1, 99])
    d = np.clip((d - alt) / max(ust - alt, 1e-6), 0.0, 1.0)
    genislik = d.shape[1]
    d = ndimage.grey_dilation(d, size=max(3, round(genislik * 0.006)) | 1)
    d = ndimage.gaussian_filter(d, sigma=max(1.0, genislik * 0.003))
    return np.round(d * 255).astype(np.uint8)


def hedefler(klasor: Path, kimlikler: list[str], yeniden: bool) -> list[tuple[Path, Path]]:
    """(kaynak görsel, çıktı yolu) çiftleri."""
    gorseller = klasor / "gorseller"
    cikti = gorseller / "derinlik"
    kaynaklar = {p.stem: p for p in sorted(gorseller.iterdir()) if p.suffix.lower() in UZANTILAR}
    if kimlikler:
        eksik = [k for k in kimlikler if k not in kaynaklar]
        if eksik:
            raise SystemExit(f"görsel bulunamadı: {', '.join(eksik)}")
        secili = kimlikler
    else:
        secili = [k for k in kaynaklar if k.startswith("S")]
    ciftler = [(kaynaklar[k], cikti / f"{k}.png") for k in secili]
    return [c for c in ciftler if yeniden or not c[1].exists()]


def main(argv: list[str]) -> None:
    yeniden = "--yeniden" in argv
    konum = [a for a in argv if not a.startswith("--")]
    if not konum:
        raise SystemExit(__doc__)
    klasor = Path(konum[0]).resolve()
    isler = hedefler(klasor, konum[1:], yeniden)
    if not isler:
        print("Yapılacak iş yok (derinlik haritaları zaten var; --yeniden ile tekrar üret).")
        return

    import torch
    from transformers import pipeline

    cihaz = "mps" if torch.backends.mps.is_available() else "cpu"
    tahmin = pipeline("depth-estimation", model=MODEL, device=cihaz)
    isler[0][1].parent.mkdir(parents=True, exist_ok=True)
    for kaynak, hedef in isler:
        gorsel = Image.open(kaynak).convert("RGB")
        oran = CIKTI_GENISLIK / gorsel.width
        gorsel = gorsel.resize((CIKTI_GENISLIK, round(gorsel.height * oran)), Image.LANCZOS)
        ham = tahmin(gorsel)["predicted_depth"]
        ham = torch.nn.functional.interpolate(
            ham.reshape(1, 1, *ham.shape[-2:]), size=(gorsel.height, gorsel.width), mode="bicubic", align_corners=False
        )[0, 0].cpu().numpy()
        Image.fromarray(isle(ham), mode="L").save(hedef)
        print(f"{kaynak.name} → {hedef.relative_to(klasor)}")


if __name__ == "__main__":
    main(sys.argv[1:])
