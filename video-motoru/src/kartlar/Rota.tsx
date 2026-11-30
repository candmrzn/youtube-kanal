import { interpolate, useCurrentFrame } from "remotion";
import type { KartVerisi } from "./semalar";
import { Zemin } from "./ortak";
import { tema } from "../tema";
import { EL_YAZISI_FONT } from "../fontlar";

export const Rota: React.FC<{ veri: KartVerisi<"rota"> }> = ({ veri }) => {
  const f = useCurrentFrame();
  const n = veri.duraklar.length;
  const gen = 1100;
  return (
    <Zemin>
      <div style={{ position: "relative", height: 420, marginTop: 40 }}>
        <svg width={gen} height={420} style={{ position: "absolute", left: 0, top: 0 }}>
          {veri.duraklar.slice(1).map((_, i) => {
            const x0 = (i / (n - 1)) * (gen - 280) + 140, x1 = ((i + 1) / (n - 1)) * (gen - 280) + 140;
            const y0 = i % 2 ? 260 : 160, y1 = (i + 1) % 2 ? 260 : 160;
            const p = interpolate(f, [15 + i * 14, 28 + i * 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return <line key={i} x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke={tema.kontur} strokeWidth={6} strokeDasharray="18 12" />;
          })}
        </svg>
        {veri.duraklar.map((d, i) => {
          const x = (i / (n - 1)) * (gen - 280) + 140, y = i % 2 ? 260 : 160;
          const p = interpolate(f, [10 + i * 14, 16 + i * 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const son = i === n - 1;
          return (
            <div key={d} style={{ position: "absolute", left: x - 22, top: y - 22, opacity: p }}>
              <div style={{ width: 44, height: 44, borderRadius: 22, background: son ? tema.kirmizi : tema.arduvaz, transform: `scale(${1.3 - 0.3 * p})` }} />
              <div style={{ position: "absolute", top: i % 2 ? 60 : -70, left: 22, transform: "translateX(-50%)", whiteSpace: "nowrap", fontFamily: EL_YAZISI_FONT, fontSize: 44, fontWeight: 700 }}>{d}</div>
            </div>
          );
        })}
      </div>
    </Zemin>
  );
};
