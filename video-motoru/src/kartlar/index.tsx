import type { Kart as KartTipi } from "../sema";
import { Takvim } from "./Takvim";
import { ZamanCizgisi } from "./ZamanCizgisi";
import { Ucret } from "./Ucret";
import { Cubuk } from "./Cubuk";
import { Saat } from "./Saat";
import { Rota } from "./Rota";
import { Liste } from "./Liste";
import { kartDogrula } from "./semalar";

export const Kart: React.FC<{ kart: KartTipi; sureKare?: number }> = ({ kart, sureKare }) => {
  const k = kartDogrula(kart);
  const v = k.veri as never;
  switch (k.tur) {
    case "takvim": return <Takvim veri={v} />;
    case "zaman-cizgisi": return <ZamanCizgisi veri={v} />;
    case "ucret": return <Ucret veri={v} />;
    case "cubuk": return <Cubuk veri={v} />;
    case "saat": return <Saat veri={v} />;
    case "rota": return <Rota veri={v} />;
    case "liste": return <Liste veri={v} sureKare={sureKare} />;
  }
};
