import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { GECIS_KARE, MUZIK_SEVIYESI, type BolumProps, type BolumSahnesi } from "./bolumTipleri";
import { SahneGorseli } from "./bilesenler/SahneGorseli";
import { Kart } from "./kartlar";
import { DilBaglami } from "./dil";
import { Efektler } from "./bilesenler/Efektler";

const KARARMA_YARIM = 4; // chapter geçişinde 8 karelik kararma

export const bolumMetadata: CalculateMetadataFunction<BolumProps> = ({ props }) => ({
  durationInFrames: Math.max(1, props.toplamKare),
  fps: props.fps,
});

const Kararma: React.FC<{ baslar: number[] }> = ({ baslar }) => {
  const f = useCurrentFrame();
  const d = Math.min(Infinity, ...baslar.map((b) => Math.abs(f - b)));
  const o = interpolate(d, [0, KARARMA_YARIM], [1, 0], { extrapolateRight: "clamp" });
  return o > 0 ? <AbsoluteFill style={{ background: "#000", opacity: o }} /> : null;
};

const GecisliGiris: React.FC<{ aktif: boolean; children: React.ReactNode }> = ({ aktif, children }) => {
  const f = useCurrentFrame();
  const o = aktif ? interpolate(f, [0, GECIS_KARE], [0, 1], { extrapolateRight: "clamp" }) : 1;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const BolumSahneleri: React.FC<{ sahneler: BolumSahnesi[] }> = ({ sahneler }) => (
  <>
    {sahneler.map((s, i) => {
      // sonraki sahne çapraz geçişle giriyorsa bu sahne altında GECIS_KARE kadar görünür kalır
      const uzatma = sahneler[i + 1]?.gecisli ? GECIS_KARE : 0;
      return (
        <Sequence key={s.sahne.id} from={s.ilk} durationInFrames={s.sure + uzatma} name={s.sahne.id}>
          <GecisliGiris aktif={!!s.gecisli}>
            {s.tur === "kart" && s.sahne.kart ? (
              <Kart kart={s.sahne.kart} sureKare={s.sure} />
            ) : (
              <SahneGorseli sahne={s.sahne} tur={s.tur === "kart" ? "eksik" : s.tur} src={s.src ? staticFile(s.src) : undefined} derinlikSrc={s.derinlikSrc ? staticFile(s.derinlikSrc) : undefined} sureKare={s.sure} klipSureKare={s.klipSureKare} grupOfset={s.grupOfset} grupSure={s.grupSure} />
            )}
          </GecisliGiris>
        </Sequence>
      );
    })}
  </>
);

export const Bolum: React.FC<BolumProps> = ({ sahneler, chapterBaslari, ses, muzik, dil = "en", efektler }) => (
  <DilBaglami.Provider value={dil}>
  <AbsoluteFill style={{ background: "#000" }}>
    <BolumSahneleri sahneler={sahneler} />
    <Kararma baslar={chapterBaslari} />
    {ses && <Audio src={staticFile(ses)} />}
    {muzik && <Audio src={staticFile(muzik)} loop volume={MUZIK_SEVIYESI} />}
    {efektler && <Efektler olaylar={efektler} />}
  </AbsoluteFill>
  </DilBaglami.Provider>
);
