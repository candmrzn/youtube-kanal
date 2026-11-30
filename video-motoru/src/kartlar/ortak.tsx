import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { tema } from "../tema";
import { BASLIK_FONT, EL_YAZISI_FONT, fontlariYukle } from "../fontlar";

fontlariYukle();

import { HARF_PER_KARE } from "./sabitler";
export { HARF_PER_KARE };

/** El yazısı not kâğıdı (kraft) rengi ve kalem mürekkebi. */
export const KAGIT = { kraft: "#CDB28A", kraftKoyu: "#B8996D", murekkep: "#2E2A26", bant: "rgba(239,230,210,0.62)" } as const;

// alt kenarı yırtık kâğıt: sabit, tekrarlanabilir bir kırık çizgi (her karede aynı)
const YIRTIK = (() => {
  const n = 60;
  const pts = ["0% 0%", "100% 0%", "100% 97%"];
  for (let i = n; i >= 0; i--) {
    const r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1; // sabit sözde rastgele
    pts.push(`${(i / n) * 100}% ${(96.2 + r * 3.6).toFixed(2)}%`);
  }
  return `polygon(${pts.join(", ")})`;
})();

const Bant: React.FC<{ sol: boolean }> = ({ sol }) => (
  <div style={{ position: "absolute", top: -26, [sol ? "left" : "right"]: 70, width: 190, height: 52, background: KAGIT.bant, transform: `rotate(${sol ? -6 : 5}deg)`, boxShadow: "0 2px 4px rgba(0,0,0,0.15)" }} />
);

export const Zemin: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const giris = interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #2B3946, ${tema.zemin} 75%)`, justifyContent: "center", alignItems: "center" }}>
      <div style={{ position: "relative", transform: `rotate(-2deg) translateY(${(1 - giris) * 40}px)`, opacity: giris, filter: "drop-shadow(0 26px 40px rgba(0,0,0,0.5))" }}>
        <div
          style={{
            width: 1240,
            minHeight: 620,
            padding: "80px 100px 90px",
            boxSizing: "border-box",
            clipPath: YIRTIK,
            background: KAGIT.kraft,
            // lif dokusu ve kenarlarda koyulaşma
            backgroundImage: [
              "radial-gradient(ellipse at 50% 45%, rgba(255,245,220,0.25), rgba(120,90,50,0.22) 85%)",
              "repeating-linear-gradient(17deg, rgba(90,65,35,0.05) 0 1px, transparent 1px 7px)",
              "repeating-linear-gradient(-71deg, rgba(255,240,210,0.06) 0 1px, transparent 1px 11px)",
            ].join(", "),
            color: KAGIT.murekkep,
            fontFamily: EL_YAZISI_FONT,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          {children}
        </div>
        <Bant sol />
        <Bant sol={false} />
      </div>
    </AbsoluteFill>
  );
};

/** Harf harf yazılan el yazısı (kalemle yazılıyormuş gibi). Ad tarihsel: önceden daktilo yazısıydı. */
export const Daktilo: React.FC<{ metin: string; bas?: number; boyut?: number; kalin?: boolean; renk?: string; hiz?: number }> = ({ metin, bas = 8, boyut = 44, kalin, renk, hiz = HARF_PER_KARE }) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.floor((f - bas) * hiz));
  const px = Math.round(boyut * 1.35); // Caveat'in x-yüksekliği küçük
  return (
    <div style={{ fontFamily: EL_YAZISI_FONT, fontSize: px, fontWeight: kalin ? 700 : 400, color: renk ?? KAGIT.murekkep, whiteSpace: "pre-wrap", minHeight: px * 1.15, lineHeight: 1.1 }}>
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
