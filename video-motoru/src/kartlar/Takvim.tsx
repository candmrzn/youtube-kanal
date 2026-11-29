import type { KartVerisi } from "./semalar";
import { Damga, Daktilo, Zemin } from "./ortak";
import { tema } from "../tema";

export const Takvim: React.FC<{ veri: KartVerisi<"takvim"> }> = ({ veri }) => (
  <Zemin>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <Daktilo metin={String(veri.yil)} boyut={64} kalin />
      {veri.gun !== undefined && <Damga bas={20} boyut={260} renk={tema.kontur} aci={0}>{veri.gun}</Damga>}
      <Damga bas={veri.gun !== undefined ? 30 : 20} boyut={130}>{veri.ay.toUpperCase()}</Damga>
    </div>
  </Zemin>
);
