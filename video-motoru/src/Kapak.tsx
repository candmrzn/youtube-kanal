import { AbsoluteFill, Img, staticFile } from "remotion";
import { tema } from "./tema";
import { buyukHarf, vurguMu } from "./dil";
import type { Dil } from "./sema";
import { BASLIK_FONT, DAKTILO_FONT, fontlariYukle } from "./fontlar";

fontlariYukle();

export type KapakProps = { src?: string; metin: string; vurgu: string; damga: string; dil?: Dil };

export const Kapak: React.FC<KapakProps> = ({ src, metin, vurgu, damga, dil = "en" }) => {
  const kelimeler = buyukHarf(metin, dil).split(/\s+/);
  return (
    <AbsoluteFill style={{ background: tema.zemin }}>
      {src && <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(20,28,36,0.85) 0%, rgba(20,28,36,0.55) 40%, rgba(20,28,36,0) 62%)" }} />
      <div style={{ position: "absolute", left: 56, top: 0, bottom: 0, width: 560, display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: BASLIK_FONT, fontWeight: 700, fontSize: 108, lineHeight: 0.98, color: tema.krem, textShadow: "0 4px 16px rgba(0,0,0,0.5)", letterSpacing: -1 }}>
        <div>
          {kelimeler.map((k, i) => (
            <span key={i} style={{ color: vurguMu(k, vurgu, dil) ? tema.kirmizi : tema.krem }}>{k}{i < kelimeler.length - 1 ? " " : ""}</span>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", right: 40, top: 36, border: `5px solid ${tema.krem}`, color: tema.krem, fontFamily: DAKTILO_FONT, fontWeight: 700, fontSize: 34, padding: "8px 18px", transform: "rotate(6deg)", opacity: 0.9, background: "rgba(20,28,36,0.35)", letterSpacing: 2 }}>
        {damga}
      </div>
    </AbsoluteFill>
  );
};
