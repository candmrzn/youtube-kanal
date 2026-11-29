import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import type { Atmosfer as AtmosferTuru } from "../sema";

const Ampul: React.FC = () => {
  const f = useCurrentFrame();
  const titreme = 0.92 + 0.08 * random(`ampul-${Math.floor(f / 3)}`);
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 50% 30%, rgba(255,200,120,0.18), rgba(0,0,0,0) 60%)",
        opacity: titreme,
        mixBlendMode: "screen",
      }}
    />
  );
};

const Toz: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill>
      {Array.from({ length: 30 }, (_, i) => {
        const x = (random(`toz-x-${i}`) * width + f * (0.2 + random(`toz-v-${i}`) * 0.4)) % width;
        const y = (random(`toz-y-${i}`) * height - f * (0.1 + random(`toz-w-${i}`) * 0.3) + height) % height;
        const r = 1.5 + random(`toz-r-${i}`) * 2.5;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: r, background: "rgba(255,245,225,0.55)" }} />;
      })}
    </AbsoluteFill>
  );
};

const Buhar: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f % 90) / 90;
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.22), rgba(255,255,255,0) 30%)",
        transform: `translate(${t * 60}px, ${-t * 80}px) scale(${1 + t * 0.6})`,
        opacity: Math.sin(t * Math.PI) * 0.8,
        filter: "blur(18px)",
      }}
    />
  );
};

const Yagmur: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill>
      {Array.from({ length: 80 }, (_, i) => {
        const x = random(`y-x-${i}`) * width;
        const y = (random(`y-y-${i}`) * height + f * 28) % height;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 1.5, height: 26, background: "rgba(220,230,240,0.35)", transform: "rotate(12deg)" }} />;
      })}
    </AbsoluteFill>
  );
};

const Kar: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill>
      {Array.from({ length: 90 }, (_, i) => {
        const r = 2 + random(`k-r-${i}`) * 4;
        const x = (random(`k-x-${i}`) * width + Math.sin((f + i * 20) / 25) * 12 + width) % width;
        const y = (random(`k-y-${i}`) * height + f * (1.2 + random(`k-v-${i}`) * 1.8)) % height;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: r, background: "rgba(255,255,255,0.85)" }} />;
      })}
    </AbsoluteFill>
  );
};

const Sis: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(90deg, rgba(230,235,240,0) 0%, rgba(230,235,240,0.25) 35%, rgba(230,235,240,0) 70%)",
        transform: `translateX(${((f * 1.2) % 2400) - 1200}px)`,
        filter: "blur(30px)",
      }}
    />
  );
};

const Gren: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: 0.06, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id={`gren-${f}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 50} />
        </filter>
        <rect width="100%" height="100%" filter={`url(#gren-${f})`} />
      </svg>
    </AbsoluteFill>
  );
};

const ESLEME: Record<AtmosferTuru, React.FC> = { ampul: Ampul, toz: Toz, buhar: Buhar, yagmur: Yagmur, kar: Kar, sis: Sis, gren: Gren };

/** gren her zaman açıktır (spec: tüm sahnelerde varsayılan). */
export const AtmosferKatmanlari: React.FC<{ katmanlar?: AtmosferTuru[] }> = ({ katmanlar = [] }) => {
  const hepsi = Array.from(new Set<AtmosferTuru>([...katmanlar, "gren"]));
  return (
    <>
      {hepsi.map((k) => {
        const B = ESLEME[k];
        return <B key={k} />;
      })}
    </>
  );
};
