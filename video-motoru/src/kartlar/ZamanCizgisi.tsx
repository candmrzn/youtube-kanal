import { interpolate, useCurrentFrame, Easing } from "remotion";
import type { KartVerisi } from "./semalar";
import { Daktilo, KAGIT, Zemin } from "./ortak";
import { tema } from "../tema";

export const ZamanCizgisi: React.FC<{ veri: KartVerisi<"zaman-cizgisi"> }> = ({ veri }) => {
  const f = useCurrentFrame();
  const dolu = interpolate(f, [25, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return (
    <Zemin>
      {veri.etiket && <Daktilo metin={veri.etiket} boyut={48} kalin />}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 80 }}>
        <Daktilo metin={veri.bas} boyut={46} bas={10} />
        <Daktilo metin={veri.son} boyut={46} bas={60} />
      </div>
      <div style={{ position: "relative", height: 7, background: "rgba(46,42,38,0.12)", marginTop: 30, borderRadius: 4, transform: "rotate(-0.6deg)" }}>
        {/* kalemle çekilen çizgi */}
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${dolu * 100}%`, background: KAGIT.murekkep, opacity: 0.85, borderRadius: 4 }} />
        <div style={{ position: "absolute", left: `calc(${dolu * 100}% - 16px)`, top: -13, width: 32, height: 32, borderRadius: 16, border: `5px solid ${tema.kirmizi}`, boxSizing: "border-box" }} />
      </div>
    </Zemin>
  );
};
