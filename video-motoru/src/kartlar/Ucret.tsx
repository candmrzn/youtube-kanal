import type { KartVerisi } from "./semalar";
import { Damga, Daktilo, Zemin, harfSuresi } from "./ortak";
import { tema } from "../tema";

export const Ucret: React.FC<{ veri: KartVerisi<"ucret"> }> = ({ veri }) => {
  const t1 = 8 + harfSuresi(veri.aciklama);
  return (
    <Zemin>
      <Daktilo metin={veri.aciklama} boyut={46} kalin />
      <div style={{ display: "flex", alignItems: "baseline", gap: 30, marginTop: 60 }}>
        <Damga bas={t1 + 4} boyut={190} renk={tema.kontur} aci={0}>{veri.tutar}</Damga>
        <Daktilo metin={veri.donem} boyut={50} bas={t1 + 12} />
      </div>
      <div style={{ marginTop: 50 }}>
        <Damga bas={t1 + 30} boyut={90}>{veri.bugun}</Damga>
      </div>
    </Zemin>
  );
};
