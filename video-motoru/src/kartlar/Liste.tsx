import type { KartVerisi } from "./semalar";
import { Daktilo, Zemin, harfSuresi } from "./ortak";
import { listeHizi } from "./zamanlama";

export const Liste: React.FC<{ veri: KartVerisi<"liste">; sureKare?: number }> = ({ veri, sureKare }) => {
  const hiz = listeHizi(veri.baslik, veri.ogeler, sureKare);
  let t = 8 + harfSuresi(veri.baslik, hiz) + 4;
  return (
    <Zemin>
      <Daktilo metin={veri.baslik} boyut={56} kalin hiz={hiz} />
      <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 10 }}>
        {veri.ogeler.map((o) => {
          const bas = t;
          t += harfSuresi(`— ${o}`, hiz) + 6;
          return <Daktilo key={o} metin={`— ${o}`} boyut={46} bas={bas} hiz={hiz} />;
        })}
      </div>
    </Zemin>
  );
};
