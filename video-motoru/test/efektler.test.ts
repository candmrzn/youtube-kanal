import { describe, it, expect } from "vitest";
import { efektOlaylari, efektSeviyesi } from "../src/efektler";
import { EFEKT_SEVIYESI } from "../src/bolumTipleri";

const FPS = 30;
const dosyalar = new Map([
  ["nida", { src: "bolum/x/ses/efekt/nida.mp3", saniye: 2 }],
  ["ruzgar", { src: "bolum/x/ses/efekt/ruzgar.mp3", saniye: 4 }],
  ["adim", { src: "bolum/x/ses/efekt/adim.mp3" }],
]);
const sahne = (sesler: object[], ilk = 300, sure = 90) => [{ id: "S010", ilk, sure, sesler: sesler as never }];

describe("efektOlaylari", () => {
  it("gecikme saniyesi kareye çevrilir", () => {
    const { olaylar } = efektOlaylari(sahne([{ ad: "nida", gecikme: 0.5 }]), FPS, 10_000, dosyalar);
    expect(olaylar[0].ilk).toBe(315);
  });

  it("sure yoksa dosya süresi; dosya süresi bilinmiyorsa sahnenin kalanı", () => {
    expect(efektOlaylari(sahne([{ ad: "nida" }]), FPS, 10_000, dosyalar).olaylar[0].sure).toBe(60);
    expect(efektOlaylari(sahne([{ ad: "adim", gecikme: 1 }]), FPS, 10_000, dosyalar).olaylar[0].sure).toBe(60);
  });

  it("sure sahne sınırını aşabilir; dosyadan uzunsa döngü", () => {
    const o = efektOlaylari(sahne([{ ad: "ruzgar", sure: 12 }]), FPS, 10_000, dosyalar).olaylar[0];
    expect(o.sure).toBe(360);
    expect(o.dongu).toBe(true);
    expect(efektOlaylari(sahne([{ ad: "nida" }]), FPS, 10_000, dosyalar).olaylar[0].dongu).toBe(false);
  });

  it("bölüm sonunu aşan olay kırpılır", () => {
    const o = efektOlaylari(sahne([{ ad: "ruzgar", sure: 12 }]), FPS, 400, dosyalar).olaylar[0];
    expect(o.sure).toBe(100);
  });

  it("dosyası olmayan efekt eksik listesine girer, olay üretilmez", () => {
    const r = efektOlaylari(sahne([{ ad: "kapi" }, { ad: "nida" }]), FPS, 10_000, dosyalar);
    expect(r.eksik).toEqual(["kapi"]);
    expect(r.olaylar).toHaveLength(1);
  });

  it("seviye yoksa varsayılan, varsa verilen", () => {
    expect(efektOlaylari(sahne([{ ad: "nida" }]), FPS, 10_000, dosyalar).olaylar[0].seviye).toBe(EFEKT_SEVIYESI);
    expect(efektOlaylari(sahne([{ ad: "nida", seviye: 0.6 }]), FPS, 10_000, dosyalar).olaylar[0].seviye).toBe(0.6);
  });
});

describe("efektSeviyesi", () => {
  it("çok kısa ve çift süreli efektlerde hata vermez", () => {
    for (const sure of [1, 2, 3, 17, 18]) for (let f = 0; f < sure; f++) expect(() => efektSeviyesi(f, sure, 0.35)).not.toThrow();
  });
  it("girişte 0'dan yükselir, ortada tam düzey, sonda alçalır", () => {
    expect(efektSeviyesi(0, 120, 0.4)).toBe(0);
    expect(efektSeviyesi(60, 120, 0.4)).toBe(0.4);
    expect(efektSeviyesi(120, 120, 0.4)).toBe(0);
  });
});
