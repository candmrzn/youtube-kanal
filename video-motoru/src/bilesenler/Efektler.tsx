import { Audio, Sequence, staticFile } from "remotion";
import type { EfektOlayi } from "../bolumTipleri";
import { efektSeviyesi } from "../efektler";

export const Efektler: React.FC<{ olaylar: EfektOlayi[] }> = ({ olaylar }) => (
  <>
    {olaylar.map((o, i) => (
      <Sequence key={i} from={o.ilk} durationInFrames={o.sure} name={`efekt ${o.src.split("/").pop()}`} layout="none">
        {/* extend: döngüde ses düzeyi eğrisi her turda baştan başlamasın (solma yalnız en başta ve en sonda) */}
        <Audio src={staticFile(o.src)} loop={o.dongu} loopVolumeCurveBehavior="extend" volume={(f) => efektSeviyesi(f, o.sure, o.seviye)} />
      </Sequence>
    ))}
  </>
);
