import { AbsoluteFill, Freeze, Img, OffthreadVideo, useCurrentFrame } from "remotion";
import { donusum } from "../hareket";
import { VARSAYILAN_KADRAJ, type Sahne } from "../sema";
import type { VarlikTuru } from "../varliklar";
import { AtmosferKatmanlari } from "./Atmosfer";
import { YerTutucu } from "./YerTutucu";

export type SahneGorseliProps = {
  sahne: Sahne;
  tur: Exclude<VarlikTuru, "kart">;
  src?: string; // staticFile ile çözülmüş adres
  sureKare: number;
  klipSureKare?: number;
};

export const SahneGorseli: React.FC<SahneGorseliProps> = ({ sahne, tur, src, sureKare, klipSureKare }) => {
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
  const d = donusum(sahne.hareket ?? "zoom-in", sureKare <= 1 ? 1 : f / (sureKare - 1), sahne.kadraj ?? VARSAYILAN_KADRAJ);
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
