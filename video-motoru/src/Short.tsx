import { AbsoluteFill, Audio, Sequence, staticFile, type CalculateMetadataFunction } from "remotion";
import type { BolumSahnesi } from "./bolumTipleri";
import { SahneGorseli } from "./bilesenler/SahneGorseli";
import { Kart } from "./kartlar";
import { tema } from "./tema";
import { DAKTILO_FONT, fontlariYukle } from "./fontlar";

fontlariYukle();

export type ShortProps = { fps: number; sureKare: number; sahneler: BolumSahnesi[]; ses?: string; sesBaslangicKare: number; etiket: string };

export const shortMetadata: CalculateMetadataFunction<ShortProps> = ({ props }) => ({ durationInFrames: Math.max(1, props.sureKare), fps: props.fps });

const GENIS = Math.round((1920 * 16) / 9); // 16:9 sahnenin dikey çerçeveye göre genişliği

const Etiket: React.FC<{ metin: string }> = ({ metin }) => (
  <div style={{ position: "absolute", left: 60, top: 140, background: tema.krem, color: tema.kontur, fontFamily: DAKTILO_FONT, fontWeight: 700, fontSize: 44, padding: "18px 28px", transform: "rotate(-2deg)", boxShadow: "0 10px 24px rgba(0,0,0,0.35)", maxWidth: 820 }}>
    {metin}
  </div>
);

export const Short: React.FC<ShortProps> = ({ sahneler, ses, sesBaslangicKare, etiket }) => (
  <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    {sahneler.map((s) => (
      <Sequence key={s.sahne.id} from={s.ilk} durationInFrames={s.sure}>
        {s.tur === "kart" && s.sahne.kart ? (
          <AbsoluteFill style={{ width: 1920, height: 1080, left: (1080 - 1920) / 2, top: (1920 - 1080) / 2, transform: "scale(0.8)" }}>
            <Kart kart={s.sahne.kart} sureKare={s.sure} />
          </AbsoluteFill>
        ) : (
          <AbsoluteFill style={{ width: GENIS, height: 1920, left: (1080 - GENIS) / 2 }}>
            <SahneGorseli sahne={s.sahne} tur={s.tur === "kart" ? "eksik" : s.tur} src={s.src ? staticFile(s.src) : undefined} derinlikSrc={s.derinlikSrc ? staticFile(s.derinlikSrc) : undefined} sureKare={s.sure} klipSureKare={s.klipSureKare} cerceve={{ en: GENIS, boy: 1920 }} />
          </AbsoluteFill>
        )}
      </Sequence>
    ))}
    <Etiket metin={etiket} />
    {ses && <Audio src={staticFile(ses)} trimBefore={sesBaslangicKare} />}
  </AbsoluteFill>
);
