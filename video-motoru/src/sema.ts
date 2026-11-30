import { z } from "zod";
import { kartVeriSemalari } from "./kartlar/semalar";

export const hareketler = ["zoom-in", "zoom-out", "pan-sol", "pan-sag", "pan-yukari", "pan-asagi", "sabit"] as const;
export const atmosferler = ["ampul", "toz", "buhar", "yagmur", "kar", "sis", "gren"] as const;
export const diller = ["en", "tr"] as const;
export type Dil = (typeof diller)[number];
export const kartTurleri = ["takvim", "zaman-cizgisi", "ucret", "cubuk", "saat", "rota", "liste"] as const;

export const kadrajSemasi = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  zoom: z.number().min(1),
});

export const kartSemasi = z.object({
  tur: z.enum(kartTurleri),
  veri: z.record(z.string(), z.unknown()),
});

export const sahneSesiSemasi = z.object({
  ad: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
  gecikme: z.number().min(0).optional(), // sn, sahne başından
  sure: z.number().positive().optional(), // sn; sahne sınırını aşabilir
  seviye: z.number().min(0).max(1).optional(),
});
export type SahneSesi = z.infer<typeof sahneSesiSemasi>;

export const sahneSemasi = z.object({
  id: z.string().regex(/^S\d{3}$/),
  chapter: z.number().int().min(1).max(12),
  anlatim: z.string().min(1),
  gorsel: z.string().regex(/^S\d{3}$/).optional(),
  prompt: z.string().min(1).optional(),
  referanslar: z.array(z.string()).optional(),
  kadraj: kadrajSemasi.optional(),
  hareket: z.enum(hareketler).optional(),
  atmosfer: z.array(z.enum(atmosferler)).optional(),
  klip_prompt: z.string().min(1).optional(),
  kart: kartSemasi.optional(),
  sesler: z.array(sahneSesiSemasi).optional(),
  // anlatımda yüksek duyguyla (bağırış, nida) okunacak bölüm; seslendirmede ayrı parça olur
  vurgu: z.string().min(1).optional(),
});

export const bolumSemasi = z
  .object({
    bolum: z.string().regex(/^[a-z0-9][a-z0-9-]*$/, "bolum yalnız küçük harf, rakam ve tire içermeli"),
    baslik: z.string().min(1),
    damga: z.string().min(1),
    chapters: z.array(z.object({ no: z.number().int().min(1).max(12), baslik: z.string().min(1) })).min(1).max(12),
    dil: z.enum(diller).optional(), // yoksa "en"
    referanslar: z.array(z.object({ id: z.string(), ad: z.string(), prompt: z.string() })),
    sahneler: z.array(sahneSemasi).min(1),
    shorts: z.array(z.object({ ad: z.string(), etiket: z.string(), ilk: z.string(), son: z.string() })).optional(),
    kapaklar: z.array(z.object({ metin: z.string(), vurgu: z.string(), gorsel: z.string(), prompt: z.string().optional() })).optional(),
    aciklama: z.object({ giris: z.string(), karakterler: z.string(), soru: z.string() }).optional(),
    etiketler: z.array(z.string()).optional(),
    muzik: z.string().optional(), // kanal/muzik/ altındaki dosya adı
    // kırmızı iplik: stil bloğundaki {RENK_KURALI} buna göre doldurulur
    efektler: z.array(z.object({ ad: z.string().regex(/^[a-z0-9][a-z0-9-]*$/), prompt: z.string().min(1), sure: z.number().positive().optional() })).optional(),
    kahraman: z.object({ tanim: z.string().min(1), esya: z.string().min(1), referans: z.string().default("R01") }).optional(),
  })
  .superRefine((b, ctx) => {
    const ids = new Set<string>();
    const chapterNolari = new Set(b.chapters.map((c) => c.no));
    const efektAdlari = new Set((b.efektler ?? []).map((e) => e.ad));
    b.sahneler.forEach((s, i) => {
      (s.sesler ?? []).forEach((ses, j) => {
        if (!efektAdlari.has(ses.ad))
          ctx.addIssue({ code: "custom", path: ["sahneler", i, "sesler", j, "ad"], message: `${s.id}: "${ses.ad}" efektler listesinde tanımlı değil` });
      });
      if (!chapterNolari.has(s.chapter))
        ctx.addIssue({ code: "custom", path: ["sahneler", i, "chapter"], message: `${s.id}: chapter ${s.chapter} chapters listesinde yok` });
      if (s.vurgu && !s.anlatim.includes(s.vurgu))
        ctx.addIssue({ code: "custom", path: ["sahneler", i, "vurgu"], message: `${s.id}: vurgu "${s.vurgu}" anlatımda geçmiyor` });
      if (ids.has(s.id)) ctx.addIssue({ code: "custom", path: ["sahneler", i, "id"], message: `${s.id}: tekrar eden sahne id'si` });
      ids.add(s.id);
      if (s.kart) {
        const r = kartVeriSemalari[s.kart.tur].safeParse(s.kart.veri);
        if (!r.success)
          ctx.addIssue({ code: "custom", path: ["sahneler", i, "kart", "veri"], message: `${s.id}: ${s.kart.tur} kartı geçersiz — ${r.error.issues.map((x) => `${x.path.join(".")} ${x.message}`).join("; ")}` });
      }
      if (!s.kart && !s.prompt && (!s.gorsel || s.gorsel === s.id))
        ctx.addIssue({ code: "custom", path: ["sahneler", i, "prompt"], message: `${s.id}: yeni görsel tanımlayan sahnede prompt zorunlu` });
    });
  });

export type Kadraj = z.infer<typeof kadrajSemasi>;
export type Kart = z.infer<typeof kartSemasi>;
export type KartTuru = (typeof kartTurleri)[number];
export type Hareket = (typeof hareketler)[number];
export type Atmosfer = (typeof atmosferler)[number];
export type Sahne = z.infer<typeof sahneSemasi>;
export type Bolum = z.infer<typeof bolumSemasi>;

export const VARSAYILAN_KADRAJ: Kadraj = { x: 0.5, y: 0.5, zoom: 1 };

export const bolumDili = (b: { dil?: Dil }): Dil => b.dil ?? "en";
