# Kanal görselleri — Flow promptları

Flow ayarları: profil için **1:1**, kapak için **16:9**; en yüksek çözünürlük. Görselleri bu klasöre şu adlarla kaydet:
`profil-kapi.png`, `profil-cirak.png`, `banner.png`. Sonra `cd video-motoru && npm run marka` ile yazılı son hâller `kanal/marka/cikti/` içine üretilir.

Ortak stil (kanalın kilitli stili; profil için 1:1). Kırmızı kuralı her promptta ayrıca yazılı.

---

## 🖼️ Profil A — Aralık kapı ve ekmek (1:1)
```
An old wooden front door of an Istanbul house standing slightly ajar at dusk, warm amber light spilling out through the gap onto a worn stone doorstep, a round loaf of crusty bread resting on the doorstep in the light. Simple, bold, iconic composition centered in a square frame with generous empty space around it, readable even when very small. Style: hand-painted gouache illustration with visible brush texture and paper tooth, muted palette of slate blue, teal, cream and lead grey warmed by amber lamplight. Strict color rule: there is NO red anywhere in this image. Soft painted edges with selective dark line accents. Calm composition. No text, no letters, no signs with writing, no watermark. 1:1 square.
```

## 🖼️ Profil B — Kırmızı bereli çırak (1:1)
Flow'da referans olarak bozacı bölümünün `R01` görselini ekle.
```
Head-and-shoulders portrait of the young apprentice from the reference (14, thin, dark wool coat a size too big, signal red knitted beanie), seen from three-quarters, holding a small glowing oil lantern near his chest, soft warm light on his face, plain dark slate-blue background. Simple, bold, iconic composition centered in a square frame, readable even when very small. Style: hand-painted gouache illustration with visible brush texture and paper tooth, muted palette of slate blue, teal, cream and lead grey warmed by amber lamplight. Strict color rule: signal red appears ONLY on the young apprentice's knitted beanie; nothing else in the image is red. Characters have simple oval heads, small dot eyes, no mouth, natural varied skin tones, simplified hands. No text, no letters, no watermark. 1:1 square.
```

## 🖼️ Kanal kapağı (banner, 16:9)
YouTube kapağı 2560×1440; her cihazda görünen alan ortadaki ince şerit. Yazı kodla oraya eklenecek, o yüzden **orta şerit sakin** kalmalı.
```
Wide panoramic street at dusk lined with old wooden and brick shopfronts and doorways, each doorway showing a different old trade at work, small and spread along the far left and far right edges: a boza seller with two metal jugs and a lantern, a milkman beside a small electric milk float with crates of glass bottles, a baker at an open oven door, a shoe-shine man with his brass box, a water seller, a telephone switchboard window. The young apprentice in a signal red knitted beanie walks with a lantern near the right side. The central horizontal band of the image is a calm, plain, softly lit empty wall and cobbled street with no people or detail, leaving room for a title. Style: hand-painted gouache illustration with visible brush texture and paper tooth, muted palette of slate blue, teal, cream and lead grey warmed by amber lamplight. Strict color rule: signal red appears ONLY on the young apprentice's knitted beanie; nothing else in the image is red. Characters have simple oval heads, small dot eyes, no mouth, natural varied skin tones, simplified hands. Period-accurate setting. No text, no letters, no signs with writing, no watermark. 16:9.
```
