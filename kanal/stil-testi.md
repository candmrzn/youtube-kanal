# Aşama 0 — Stil testi (Google Flow)

Amaç: kanalın görsel stilini seçmek ve Flow'un gerçek çözünürlüğünü ve kredi maliyetini ölçmek.

## Flow'da ayarlar
- En-boy oranı: **16:9 (yatay)**
- Kalite/çözünürlük: **mevcut en yüksek** seçenek (2K/4K varsa onu seç)
- Her prompttan 2–4 çıktı alabilirsin. En iyisini indir.
- Dosya adı: `A1.png`, `A2.png`, `A3.png`, `B1.png` … (varyant harfi + sahne numarası). `kanal/stil-testi/` klasörüne koy.

Üç varyantın sahneleri aynı, yalnızca stil bloğu değişiyor. Böylece stilleri yan yana karşılaştırabiliriz.

**"Kırmızı iplik" kuralı:** Kahraman her sahnede tek bir sinyal kırmızısı eşya taşır. Sahnede başka hiçbir şey kırmızı olmamalı. Çıktılarda buna uyulup uyulmadığına da bak.

---

## Varyant A — Orta yüzyıl editoryal baskı (ana öneri)

### A1 — Şafak öncesi sokak
```
A milkman in his early twenties stands beside a small electric milk float on a quiet terraced street in East London, March 1962, about 4 a.m. Wet cobbles reflect a single street lamp, rows of identical brick terraced houses with dark windows, crates of glass milk bottles on the float. He wears a dark overcoat, a peaked cap and a signal red knitted scarf. He is centered in the frame, seen from three-quarters, breath visible in the cold air. Wide shot.
Style: mid-century editorial illustration, limited muted palette of slate blue, teal, cream and lead grey, with signal red used ONLY on the main character's signature item. Bold dark brown-black ink outlines, flat color fills, subtle risograph paper grain. Characters have simple oval heads, small dot eyes, no mouth, natural varied skin tones, simplified hands. Period-accurate setting, props and vehicles. Calm cinematic composition, soft natural light. No text, no letters, no signs with writing, no watermark. 16:9.
```

### A2 — Kapı eşiği yakın plan
```
Close-up of a gloved hand placing two glass pint bottles of milk with foil caps on a worn stone doorstep, next to a folded handwritten note tucked under an empty bottle. A dark painted front door with a brass letterbox fills the background. The glove is signal red. Early morning blue light, 1962 London. Close-up, centered composition.
Style: mid-century editorial illustration, limited muted palette of slate blue, teal, cream and lead grey, with signal red used ONLY on the main character's signature item. Bold dark brown-black ink outlines, flat color fills, subtle risograph paper grain. Characters have simple oval heads, small dot eyes, no mouth, natural varied skin tones, simplified hands. Period-accurate setting, props and vehicles. Calm cinematic composition, soft natural light. No text, no letters, no signs with writing, no watermark. 16:9.
```

### A3 — Bowling salonu, pinlerin arkası (başka dönem/ülke kontrolü)
```
A teenage boy sits on a narrow ledge in the dark pit behind the pins of a 1951 Chicago bowling alley, knees pulled up, waiting. In front of him ten wooden pins stand on the polished lane, a heavy black bowling ball rolling toward them from far away. Warm overhead lamps above the lanes, deep shadow in the pit. He wears a white shirt, suspenders and a signal red flat cap. The boy is centered in the frame. Medium shot from the side of the pit.
Style: mid-century editorial illustration, limited muted palette of slate blue, teal, cream and lead grey, with signal red used ONLY on the main character's signature item. Bold dark brown-black ink outlines, flat color fills, subtle risograph paper grain. Characters have simple oval heads, small dot eyes, no mouth, natural varied skin tones, simplified hands. Period-accurate setting, props and vehicles. Calm cinematic composition, soft natural light. No text, no letters, no signs with writing, no watermark. 16:9.
```

---

## Varyant B — Temiz düz vektör

Aynı sahne metinleri; stil bloğu farklı.

### B1
```
A milkman in his early twenties stands beside a small electric milk float on a quiet terraced street in East London, March 1962, about 4 a.m. Wet cobbles reflect a single street lamp, rows of identical brick terraced houses with dark windows, crates of glass milk bottles on the float. He wears a dark overcoat, a peaked cap and a signal red knitted scarf. He is centered in the frame, seen from three-quarters, breath visible in the cold air. Wide shot.
Style: clean flat vector illustration, limited muted palette of slate blue, teal, cream and lead grey, with signal red used ONLY on the main character's signature item. Thin even dark outlines, smooth flat fills with soft two-tone shading, no texture or grain. Characters have simple oval heads, small dot eyes, no mouth, natural varied skin tones, simplified hands. Period-accurate setting, props and vehicles. Calm cinematic composition, soft natural light. No text, no letters, no signs with writing, no watermark. 16:9.
```

### B2
```
Close-up of a gloved hand placing two glass pint bottles of milk with foil caps on a worn stone doorstep, next to a folded handwritten note tucked under an empty bottle. A dark painted front door with a brass letterbox fills the background. The glove is signal red. Early morning blue light, 1962 London. Close-up, centered composition.
Style: clean flat vector illustration, limited muted palette of slate blue, teal, cream and lead grey, with signal red used ONLY on the main character's signature item. Thin even dark outlines, smooth flat fills with soft two-tone shading, no texture or grain. Characters have simple oval heads, small dot eyes, no mouth, natural varied skin tones, simplified hands. Period-accurate setting, props and vehicles. Calm cinematic composition, soft natural light. No text, no letters, no signs with writing, no watermark. 16:9.
```

### B3
```
A teenage boy sits on a narrow ledge in the dark pit behind the pins of a 1951 Chicago bowling alley, knees pulled up, waiting. In front of him ten wooden pins stand on the polished lane, a heavy black bowling ball rolling toward them from far away. Warm overhead lamps above the lanes, deep shadow in the pit. He wears a white shirt, suspenders and a signal red flat cap. The boy is centered in the frame. Medium shot from the side of the pit.
Style: clean flat vector illustration, limited muted palette of slate blue, teal, cream and lead grey, with signal red used ONLY on the main character's signature item. Thin even dark outlines, smooth flat fills with soft two-tone shading, no texture or grain. Characters have simple oval heads, small dot eyes, no mouth, natural varied skin tones, simplified hands. Period-accurate setting, props and vehicles. Calm cinematic composition, soft natural light. No text, no letters, no signs with writing, no watermark. 16:9.
```

---

## Varyant C — Guaj boya dokusu, sıcak ışık

### C1
```
A milkman in his early twenties stands beside a small electric milk float on a quiet terraced street in East London, March 1962, about 4 a.m. Wet cobbles reflect a single street lamp, rows of identical brick terraced houses with dark windows, crates of glass milk bottles on the float. He wears a dark overcoat, a peaked cap and a signal red knitted scarf. He is centered in the frame, seen from three-quarters, breath visible in the cold air. Wide shot.
Style: hand-painted gouache illustration with visible brush texture and paper tooth, muted palette of slate blue, teal, cream and lead grey warmed by amber lamplight, with signal red used ONLY on the main character's signature item. Soft painted edges with selective dark line accents. Characters have simple oval heads, small dot eyes, no mouth, natural varied skin tones, simplified hands. Period-accurate setting, props and vehicles. Calm cinematic composition. No text, no letters, no signs with writing, no watermark. 16:9.
```

### C2
```
Close-up of a gloved hand placing two glass pint bottles of milk with foil caps on a worn stone doorstep, next to a folded handwritten note tucked under an empty bottle. A dark painted front door with a brass letterbox fills the background. The glove is signal red. Early morning blue light, 1962 London. Close-up, centered composition.
Style: hand-painted gouache illustration with visible brush texture and paper tooth, muted palette of slate blue, teal, cream and lead grey warmed by amber lamplight, with signal red used ONLY on the main character's signature item. Soft painted edges with selective dark line accents. Characters have simple oval heads, small dot eyes, no mouth, natural varied skin tones, simplified hands. Period-accurate setting, props and vehicles. Calm cinematic composition. No text, no letters, no signs with writing, no watermark. 16:9.
```

### C3
```
A teenage boy sits on a narrow ledge in the dark pit behind the pins of a 1951 Chicago bowling alley, knees pulled up, waiting. In front of him ten wooden pins stand on the polished lane, a heavy black bowling ball rolling toward them from far away. Warm overhead lamps above the lanes, deep shadow in the pit. He wears a white shirt, suspenders and a signal red flat cap. The boy is centered in the frame. Medium shot from the side of the pit.
Style: hand-painted gouache illustration with visible brush texture and paper tooth, muted palette of slate blue, teal, cream and lead grey warmed by amber lamplight, with signal red used ONLY on the main character's signature item. Soft painted edges with selective dark line accents. Characters have simple oval heads, small dot eyes, no mouth, natural varied skin tones, simplified hands. Period-accurate setting, props and vehicles. Calm cinematic composition. No text, no letters, no signs with writing, no watermark. 16:9.
```

---

## Klip denemesi (görselden-videoya)

En beğendiğin varyantın **2. görselini** (kapı eşiği) Flow'da başlangıç karesi olarak kullan. Hızlı/ucuz video modelini seç, süre en kısa (4–6 sn).

```
The gloved hand slowly sets the second milk bottle down on the doorstep and withdraws out of frame. The camera stays completely still. Nothing else moves except a faint wisp of breath vapor drifting through the cold air. Keep the exact illustration style, colors and outlines of the source image. No new objects, no text.
```

İndirdiğin klibi `kanal/stil-testi/klip.mp4` olarak kaydet.

---

## Ölçüm tablosu (sen dolduracaksın)

| Varyant | Beğeni (1–5) | Not | İndirilen çözünürlük (px) | Görsel başına kredi |
|---|---|---|---|---|
| A | | | | |
| B | | | | |
| C | | | | |

| Klip | Model adı | Süre | Kredi | Stil korundu mu? |
|---|---|---|---|---|
| Kapı eşiği | | | | |

Aylık toplam kredin: ______

**Karar (29 Kasım 2026):** Seçilen varyant: **C — guaj boya dokusu**. Stil bloğu `kanal/stil-blogu.txt` dosyasına kilitlendi.

**Ölçüm sonuçları:**
- Görsel üretimi kredi harcamıyor.
- Klip (hızlı model, görselden videoya): **18 kredi**, çıktı **720p**. Stil korundu.
- Bölüm başına 11 klip ≈ 198 kredi.
- Görsel çözünürlüğü: ölçülecek.
