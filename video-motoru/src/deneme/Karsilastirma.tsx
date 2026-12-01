/* DENEME: aynı sahne önce şimdiki yöntemle, sonra Three.js ile. */
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { SahneGorseli } from "../bilesenler/SahneGorseli";
import { UcBoyutSahne } from "./UcBoyutSahne";

export const DENEME_SURE = 180; // her yarı 6 sn

const Etiket: React.FC<{ metin: string }> = ({ metin }) => (
  <div style={{ position: "absolute", top: 36, left: 40, padding: "8px 18px", background: "rgba(0,0,0,0.55)", color: "#fff", fontFamily: "sans-serif", fontSize: 34, letterSpacing: 2, borderRadius: 6 }}>{metin}</div>
);

export const Karsilastirma: React.FC = () => {
  const src = staticFile("deneme/S041.jpg");
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={DENEME_SURE}>
        <SahneGorseli sahne={{ id: "S041", chapter: 4, anlatim: "", hareket: "zoom-in", atmosfer: ["kar"] }} tur="gorsel" src={src} sureKare={DENEME_SURE} />
        <Etiket metin="ŞİMDİKİ" />
      </Sequence>
      <Sequence from={DENEME_SURE} durationInFrames={DENEME_SURE}>
        <UcBoyutSahne src={src} derinlikSrc={staticFile("deneme/S041-derinlik.png")} fener={{ x: 0.326, y: 0.708 }} kar={700} agiz={{ x: 0.505, y: 0.49 }} sis={0.4} />
        <Etiket metin="THREE.JS" />
      </Sequence>
    </AbsoluteFill>
  );
};
