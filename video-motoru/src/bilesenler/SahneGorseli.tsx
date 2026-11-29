import { AbsoluteFill, Freeze, Img, OffthreadVideo, useCurrentFrame } from "remotion";
import { donusum } from "../hareket";
import { parallax } from "../derinlik";
import { DerinlikliGorsel } from "./DerinlikliGorsel";
import { VARSAYILAN_KADRAJ, type Sahne } from "../sema";
import type { VarlikTuru } from "../varliklar";
import { AtmosferKatmanlari } from "./Atmosfer";
import { YerTutucu } from "./YerTutucu";

export type SahneGorseliProps = {
  sahne: Sahne;
  tur: Exclude<VarlikTuru, "kart">;
  src?: string; // staticFile ile çözülmüş adres
  derinlikSrc?: string; // varsa görsel derinlikli parallax ile oynar
  sureKare: number;
  cerceve?: { en: number; boy: number }; // kapsayıcı kutu video boyutundan farklıysa (Shorts)
  klipSureKare?: number;
  grupOfset?: number; // hareket grubunda bu sahneden önceki kare sayısı
  grupSure?: number; // hareket grubunun toplam süresi
};

export const SahneGorseli: React.FC<SahneGorseliProps> = ({ sahne, tur, src, derinlikSrc, sureKare, klipSureKare, cerceve, grupOfset = 0, grupSure }) => {
  const f = useCurrentFrame();
  if (tur === "eksik" || !src) {
    return (
      <AbsoluteFill>
        <YerTutucu sahneId={sahne.id} />
      </AbsoluteFill>
    );
  }
  if (tur === "klip") {
    const video = <OffthreadVideo src={src} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />;
    const donmus = klipSureKare !== undefined && f >= klipSureKare - 1;
    return (
      <AbsoluteFill>
        {donmus ? <Freeze frame={klipSureKare - 1}>{video}</Freeze> : video}
        <AtmosferKatmanlari katmanlar={sahne.atmosfer} />
      </AbsoluteFill>
    );
  }
  const hareket = sahne.hareket ?? "zoom-in";
  const toplam = grupSure ?? sureKare;
  const ilerleme = toplam <= 1 ? 1 : Math.min(1, (f + grupOfset) / (toplam - 1));
  const d = donusum(hareket, ilerleme, sahne.kadraj ?? VARSAYILAN_KADRAJ);
  if (derinlikSrc) {
    return (
      <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
        <DerinlikliGorsel src={src} derinlikSrc={derinlikSrc} donusum={d} parallax={parallax(hareket, ilerleme)} cerceve={cerceve} />
        <AtmosferKatmanlari katmanlar={sahne.atmosfer} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <Img
        src={src}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transformOrigin: "50% 50%",
          transform: `scale(${d.olcek}) translate(${(0.5 - d.x) * 100}%, ${(0.5 - d.y) * 100}%)`,
        }}
      />
      <AtmosferKatmanlari katmanlar={sahne.atmosfer} />
    </AbsoluteFill>
  );
};
