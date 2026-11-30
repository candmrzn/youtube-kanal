import { AbsoluteFill, Img, staticFile } from "remotion";
import { tema } from "../tema";
import { BASLIK_FONT, EL_YAZISI_FONT, fontlariYukle } from "../fontlar";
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
export type BannerStili = "not" | "duvar" | "tabela" | "sade";
export type BannerProps = { src?: string; stil?: BannerStili };

const krem = tema.krem;

// eski boyalı duvar reklamı gibi: koyu boya, hafif aşınmış (multiply ile duvar dokusu içinden görünür)
const Duvar: React.FC = () => (
  <div style={{ textAlign: "center", color: "#24303A", mixBlendMode: "multiply", opacity: 0.88, transform: "rotate(-1deg)" }}>
    <div style={{ fontFamily: BASLIK_FONT, fontWeight: 700, fontSize: 172, letterSpacing: 4, lineHeight: 1 }}>EKMEK KAPISI</div>
    <div style={{ height: 10, width: 640, margin: "22px auto 18px", background: tema.kirmizi }} />
    <div style={{ fontFamily: EL_YAZISI_FONT, fontSize: 80, fontWeight: 700 }}>{SLOGAN}</div>
  </div>
);

// asılı dükkân tabelası: koyu ahşap levha, krem harfler, iki zincir
const Tabela: React.FC = () => (
  <div style={{ position: "relative", transform: "rotate(-0.8deg)", filter: "drop-shadow(0 22px 30px rgba(0,0,0,0.5))" }}>
    {[160, 1060].map((x) => (
      <div key={x} style={{ position: "absolute", left: x, top: -120, width: 6, height: 120, background: "repeating-linear-gradient(180deg, #4a4038 0 14px, #2a231e 14px 18px)" }} />
    ))}
    <div style={{ width: 1230, height: 330, borderRadius: 14, border: `8px solid #2A211C`, boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center",
      background: "linear-gradient(180deg, #5a4232, #3d2c21)", backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0 3px, transparent 3px 19px), linear-gradient(180deg, #5a4232, #3d2c21)" }}>
      <div style={{ fontFamily: BASLIK_FONT, fontWeight: 700, fontSize: 170, letterSpacing: 4, color: krem, lineHeight: 1 }}>Ekmek Kapısı</div>
      <div style={{ fontFamily: EL_YAZISI_FONT, fontSize: 64, color: "#E8C98A", marginTop: 8 }}>{SLOGAN}</div>
    </div>
  </div>
);

// sade: kutu yok; koyu başlık + kırmızı çizgi + el yazısı slogan, arkada yumuşak açık hale
const Sade: React.FC = () => (
  <div style={{ textAlign: "center", padding: "50px 140px", background: "radial-gradient(ellipse at 50% 50%, rgba(239,230,210,0.55), rgba(239,230,210,0) 70%)" }}>
    <div style={{ fontFamily: BASLIK_FONT, fontWeight: 700, fontSize: 200, color: tema.kontur, lineHeight: 1 }}>Ekmek Kapısı</div>
    <div style={{ height: 10, width: 520, margin: "20px auto 16px", background: tema.kirmizi, borderRadius: 5 }} />
    <div style={{ fontFamily: EL_YAZISI_FONT, fontSize: 80, fontWeight: 700, color: tema.kontur }}>{SLOGAN}</div>
  </div>
);

const Not: React.FC = () => (
  <div style={{ position: "relative", transform: "rotate(-1.5deg)", filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.45))" }}>
    <div style={{ width: 1180, height: 330, background: KAGIT.kraft, backgroundImage: kraftDoku, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", color: KAGIT.murekkep, fontFamily: EL_YAZISI_FONT }}>
      <div style={{ fontSize: 190, fontWeight: 700, lineHeight: 1 }}>{KANAL_ADI}</div>
      <div style={{ fontSize: 66, marginTop: 6 }}>{SLOGAN}</div>
    </div>
    <div style={{ position: "absolute", top: -22, left: 90, width: 200, height: 50, background: KAGIT.bant, transform: "rotate(-6deg)" }} />
    <div style={{ position: "absolute", top: -22, right: 90, width: 200, height: 50, background: KAGIT.bant, transform: "rotate(5deg)" }} />
  </div>
);

const STILLER: Record<BannerStili, React.FC> = { not: Not, duvar: Duvar, tabela: Tabela, sade: Sade };

export const KanalBanner: React.FC<BannerProps> = ({ src, stil = "tabela" }) => {
  const Yazi = STILLER[stil];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, #2B3946, ${tema.zemin} 75%)` }}>
      {src && <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.05)" }} />}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <Yazi />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
