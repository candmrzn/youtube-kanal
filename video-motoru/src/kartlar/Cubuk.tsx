import { interpolate, useCurrentFrame, Easing } from "remotion";
import type { KartVerisi } from "./semalar";
import { Daktilo, Zemin } from "./ortak";
import { tema } from "../tema";
import { EL_YAZISI_FONT } from "../fontlar";

export const Cubuk: React.FC<{ veri: KartVerisi<"cubuk"> }> = ({ veri }) => {
  const f = useCurrentFrame();
  const azami = Math.max(...veri.ogeler.map((o) => o.deger)) || 1;
  return (
    <Zemin>
      <Daktilo metin={veri.birim} boyut={44} kalin />
      <div style={{ display: "flex", flexDirection: "column", gap: 26, marginTop: 40 }}>
        {veri.ogeler.map((o, i) => {
          const p = interpolate(f, [15 + i * 8, 45 + i * 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
          return (
            <div key={o.ad} style={{ display: "flex", alignItems: "center", gap: 24, fontFamily: EL_YAZISI_FONT, fontSize: 50 }}>
              <div style={{ width: 300, textAlign: "right" }}>{o.ad}</div>
              <div style={{ height: 54, width: `${(o.deger / azami) * 640 * p}px`, background: o.vurgu ? tema.kirmizi : tema.arduvaz }} />
              <div style={{ opacity: p, fontWeight: 700 }}>{o.deger}</div>
            </div>
          );
        })}
      </div>
    </Zemin>
  );
};
