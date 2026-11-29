import { AbsoluteFill } from "remotion";
import { tema } from "../tema";

export const YerTutucu: React.FC<{ sahneId: string }> = ({ sahneId }) => (
  <AbsoluteFill style={{ background: "#777", justifyContent: "center", alignItems: "center" }}>
    <div style={{ fontFamily: "monospace", fontSize: 96, color: tema.krem }}>{sahneId}</div>
    <div style={{ fontFamily: "monospace", fontSize: 36, color: tema.krem, opacity: 0.8 }}>görsel eksik</div>
  </AbsoluteFill>
);
