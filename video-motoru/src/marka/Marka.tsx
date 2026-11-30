import { AbsoluteFill, Img, staticFile } from "remotion";
import { tema } from "../tema";
import { EL_YAZISI_FONT, fontlariYukle } from "../fontlar";
import { KAGIT } from "../kartlar/ortak";

fontlariYukle();

export const KANAL_ADI = "Ekmek Kapısı";
export const SLOGAN = "Eski meslekleri bir günlüğüne yaşa";

const kraftDoku = [
  "radial-gradient(ellipse at 50% 45%, rgba(255,245,220,0.28), rgba(120,90,50,0.25) 85%)",
  "repeating-linear-gradient(17deg, rgba(90,65,35,0.05) 0 1px, transparent 1px 7px)",
  "repeating-linear-gradient(-71deg, rgba(255,240,210,0.06) 0 1px, transparent 1px 11px)",
].join(", ");

/** 800×800 profil. src varsa görsel (YouTube yuvarlak kırpar), yoksa kraft kâğıt üstünde el yazısı amblem. */
export type ProfilProps = { src?: string };
export const KanalProfil: React.FC<ProfilProps> = ({ src }) =>
  src ? (
    <AbsoluteFill style={{ background: tema.zemin }}>
      {/* Flow görsellerindeki boyalı beyaz kâğıt kenarı yuvarlak kırpmada görünmesin */}
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.12)" }} />
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: KAGIT.kraft, backgroundImage: kraftDoku, justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: EL_YAZISI_FONT, fontWeight: 700, color: KAGIT.murekkep, fontSize: 210, lineHeight: 0.92, textAlign: "center", transform: "rotate(-4deg)" }}>
        Ekmek
        <br />
        Kapısı
        <div style={{ height: 14, width: 420, margin: "18px auto 0", background: tema.kirmizi, borderRadius: 7, transform: "rotate(-1.5deg)" }} />
      </div>
    </AbsoluteFill>
  );

/** 2560×1440 kanal kapağı. Yazı her cihazda görünen orta güvenli alanda (1546×423). */
export type BannerProps = { src?: string };
export const KanalBanner: React.FC<BannerProps> = ({ src }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, #2B3946, ${tema.zemin} 75%)` }}>
    {src && <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.05)" }} />}
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ position: "relative", transform: "rotate(-1.5deg)", filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.45))" }}>
        <div style={{ width: 1180, height: 330, background: KAGIT.kraft, backgroundImage: kraftDoku, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", color: KAGIT.murekkep, fontFamily: EL_YAZISI_FONT }}>
          <div style={{ fontSize: 190, fontWeight: 700, lineHeight: 1 }}>{KANAL_ADI}</div>
          <div style={{ fontSize: 66, marginTop: 6 }}>{SLOGAN}</div>
        </div>
        <div style={{ position: "absolute", top: -22, left: 90, width: 200, height: 50, background: KAGIT.bant, transform: "rotate(-6deg)" }} />
        <div style={{ position: "absolute", top: -22, right: 90, width: 200, height: 50, background: KAGIT.bant, transform: "rotate(5deg)" }} />
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
