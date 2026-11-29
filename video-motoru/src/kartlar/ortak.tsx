import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { tema } from "../tema";
import { BASLIK_FONT, DAKTILO_FONT, fontlariYukle } from "../fontlar";

fontlariYukle();

import { HARF_PER_KARE } from "./sabitler";
export { HARF_PER_KARE };

export const Zemin: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const giris = interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #2B3946, ${tema.zemin} 75%)`, justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          background: tema.krem,
          width: 1280,
          minHeight: 640,
          padding: "70px 90px",
          boxSizing: "border-box",
          boxShadow: "0 30px 60px rgba(0,0,0,0.45)",
          transform: `rotate(-1deg) translateY(${(1 - giris) * 40}px)`,
          opacity: giris,
          backgroundImage: "repeating-linear-gradient(0deg, rgba(62,84,104,0.10) 0 2px, transparent 2px 56px)",
          color: tema.kontur,
          fontFamily: DAKTILO_FONT,
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

export const Daktilo: React.FC<{ metin: string; bas?: number; boyut?: number; kalin?: boolean; renk?: string; hiz?: number }> = ({ metin, bas = 8, boyut = 44, kalin, renk, hiz = HARF_PER_KARE }) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.floor((f - bas) * hiz));
  return (
    <div style={{ fontFamily: DAKTILO_FONT, fontSize: boyut, fontWeight: kalin ? 700 : 400, color: renk ?? tema.kontur, whiteSpace: "pre-wrap", minHeight: boyut * 1.3 }}>
      {metin.slice(0, n)}
    </div>
  );
};

/** Damga basma: ölçek 1.3→1, opaklık 0→1. */
export const Damga: React.FC<{ bas: number; children: React.ReactNode; renk?: string; boyut?: number; aci?: number }> = ({ bas, children, renk = tema.kirmizi, boyut = 120, aci = -4 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [bas, bas + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  return (
    <div style={{ fontFamily: BASLIK_FONT, fontWeight: 700, fontSize: boyut, color: renk, opacity: p, transform: `scale(${1.3 - 0.3 * p}) rotate(${aci}deg)`, display: "inline-block", lineHeight: 1.05 }}>
      {children}
    </div>
  );
};

export const harfSuresi = (metin: string, hiz = HARF_PER_KARE) => Math.ceil(metin.length / hiz);
