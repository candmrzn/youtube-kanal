import { interpolate, useCurrentFrame, Easing } from "remotion";
import type { KartVerisi } from "./semalar";
import { Daktilo, Zemin } from "./ortak";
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
      <div style={{ position: "relative", height: 16, background: "rgba(42,33,28,0.15)", marginTop: 30, borderRadius: 8 }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${dolu * 100}%`, background: tema.petrol, borderRadius: 8 }} />
        <div style={{ position: "absolute", left: `calc(${dolu * 100}% - 18px)`, top: -10, width: 36, height: 36, borderRadius: 18, background: tema.kirmizi }} />
      </div>
    </Zemin>
  );
};
