import { Composition, staticFile } from "remotion";
import { Kart } from "./kartlar";
import { Bolum, bolumMetadata } from "./Bolum";
import { Short, shortMetadata, type ShortProps } from "./Short";
import { Kapak, type KapakProps } from "./Kapak";
import type { BolumProps } from "./bolumTipleri";
import type { Kart as KartTipi } from "./sema";
import { KanalBanner, KanalProfil, type BannerProps, type ProfilProps } from "./marka/Marka";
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
    <Composition id="Short" component={Short} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{ fps: 30, sureKare: 30, sahneler: [], sesBaslangicKare: 0, etiket: "Your first round" } as ShortProps} calculateMetadata={shortMetadata} />
    <Composition id="Kapak" component={Kapak} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{ metin: "THE ROUND IS YOURS", vurgu: "YOURS", damga: "1962 · LONDON" } as KapakProps} />
    <Composition id="KanalProfil" component={KanalProfil} durationInFrames={1} fps={30} width={800} height={800} defaultProps={{} as ProfilProps} />
    <Composition id="KanalBanner" component={KanalBanner} durationInFrames={1} fps={30} width={2560} height={1440} defaultProps={{} as BannerProps} />
  </>
);
