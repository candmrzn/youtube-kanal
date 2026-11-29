import { Composition, staticFile } from "remotion";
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
  </>
);
