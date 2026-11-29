import type { KartVerisi } from "./semalar";
import { Daktilo, Zemin, harfSuresi } from "./ortak";

export const Liste: React.FC<{ veri: KartVerisi<"liste"> }> = ({ veri }) => {
  let t = 8 + harfSuresi(veri.baslik) + 4;
  return (
    <Zemin>
      <Daktilo metin={veri.baslik} boyut={56} kalin />
      <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 10 }}>
        {veri.ogeler.map((o) => {
          const bas = t;
          t += harfSuresi(o) + 6;
          return <Daktilo key={o} metin={`— ${o}`} boyut={46} bas={bas} />;
        })}
      </div>
    </Zemin>
  );
};
