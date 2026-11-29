import { Audio, Sequence, interpolate, staticFile } from "remotion";
import { EFEKT_SOLMA_KARE, type EfektOlayi } from "../bolumTipleri";

/** Girişte ve çıkışta kısa yükselme/alçalma ile ses düzeyi. */
const solma = (f: number, sure: number) => {
  const k = Math.min(EFEKT_SOLMA_KARE, Math.floor(sure / 2));
  if (k < 1) return 1;
  return interpolate(f, [0, k, sure - k, sure], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

export const Efektler: React.FC<{ olaylar: EfektOlayi[] }> = ({ olaylar }) => (
  <>
    {olaylar.map((o, i) => (
      <Sequence key={i} from={o.ilk} durationInFrames={o.sure} name={`efekt ${o.src.split("/").pop()}`} layout="none">
        <Audio src={staticFile(o.src)} loop={o.dongu} volume={(f) => o.seviye * solma(f, o.sure)} />
      </Sequence>
    ))}
  </>
);
