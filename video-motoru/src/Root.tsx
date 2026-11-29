import { Composition, staticFile } from "remotion";
import { Kart } from "./kartlar";
import { Bolum, bolumMetadata } from "./Bolum";
import type { BolumProps } from "./bolumTipleri";
import type { Kart as KartTipi } from "./sema";
import { SahneGorseli, type SahneGorseliProps } from "./bilesenler/SahneGorseli";

const onizlemeProps: SahneGorseliProps = {
  sahne: { id: "S001", chapter: 1, anlatim: "", hareket: "zoom-in", atmosfer: ["ampul", "toz"], kadraj: { x: 0.45, y: 0.5, zoom: 1.2 } },
  tur: "gorsel",
  src: staticFile("_onizleme/S001.png"),
  sureKare: 90,
};

export const Root: React.FC = () => (
  <>
    <Composition id="SahneOnizleme" component={SahneGorseli} durationInFrames={90} fps={30} width={1920} height={1080} defaultProps={onizlemeProps} />
    <Composition id="KartOnizleme" component={Kart} durationInFrames={120} fps={30} width={1920} height={1080} defaultProps={{ kart: { tur: "ucret", veri: { tutar: "£9 10s", donem: "per week", bugun: "≈ £190 today", aciklama: "Milkman's wage, 1962" } } as KartTipi }} />
    <Composition id="Bolum" component={Bolum} durationInFrames={30} fps={30} width={1920} height={1080} defaultProps={{ fps: 30, toplamKare: 30, sahneler: [], chapterBaslari: [] } as BolumProps} calculateMetadata={bolumMetadata} />
  </>
);
