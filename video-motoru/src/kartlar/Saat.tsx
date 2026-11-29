import { interpolate, useCurrentFrame, Easing } from "remotion";
import type { KartVerisi } from "./semalar";
import { Daktilo, Zemin } from "./ortak";
import { tema } from "../tema";

const dakika = (s: string) => {
  const [h, m] = s.split(":").map(Number);
  return h * 60 + m;
};

export const Saat: React.FC<{ veri: KartVerisi<"saat"> }> = ({ veri }) => {
  const f = useCurrentFrame();
  const bas = dakika(veri.bas);
  let son = dakika(veri.son);
  if (son <= bas) son += 24 * 60;
  const p = interpolate(f, [20, 75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const simdi = bas + (son - bas) * p;
  const yelkovan = ((simdi % 60) / 60) * 360;
  const akrep = (((simdi / 60) % 12) / 12) * 360;
  const R = 200;
  const yay = (a0: number, a1: number) => {
    const n = (a: number) => [R + (R - 20) * Math.sin((a * Math.PI) / 180), R - (R - 20) * Math.cos((a * Math.PI) / 180)];
    const [x0, y0] = n(a0), [x1, y1] = n(a1);
    return `M ${R} ${R} L ${x0} ${y0} A ${R - 20} ${R - 20} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`;
  };
  const basAci = (((bas / 60) % 12) / 12) * 360;
  const simdiAci = basAci + ((simdi - bas) / 720) * 360;
  return (
    <Zemin>
      <div style={{ display: "flex", alignItems: "center", gap: 80 }}>
        <svg width={2 * R} height={2 * R}>
          <circle cx={R} cy={R} r={R - 6} fill="none" stroke={tema.kontur} strokeWidth={10} />
          {simdiAci - basAci > 0.5 && <path d={yay(basAci, Math.min(simdiAci, basAci + 359.9))} fill={tema.kirmizi} opacity={0.35} />}
          <line x1={R} y1={R} x2={R + 110 * Math.sin((akrep * Math.PI) / 180)} y2={R - 110 * Math.cos((akrep * Math.PI) / 180)} stroke={tema.kontur} strokeWidth={14} strokeLinecap="round" />
          <line x1={R} y1={R} x2={R + 160 * Math.sin((yelkovan * Math.PI) / 180)} y2={R - 160 * Math.cos((yelkovan * Math.PI) / 180)} stroke={tema.kontur} strokeWidth={7} strokeLinecap="round" />
          <circle cx={R} cy={R} r={12} fill={tema.kirmizi} />
        </svg>
        <div>
          <Daktilo metin={veri.etiket} boyut={50} kalin />
          <Daktilo metin={`${veri.bas} – ${veri.son}`} boyut={64} bas={25} />
        </div>
      </div>
    </Zemin>
  );
};
