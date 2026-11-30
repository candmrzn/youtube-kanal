"""Bozacı deneme bölümünün tek kaynağı: sahneler.json ve senaryo.md'yi üretir.

Kullanım: python3 _uret.py .
"""
import json
import sys
from pathlib import Path

HERO = "the young apprentice from the reference (14, thin, dark wool coat a size too big, grey trousers, worn shoes, signal red knitted beanie)"
USTA = "Kâzım Usta from the reference (a broad-shouldered boza seller in his fifties, thick grey moustache, heavy dark wool coat, flat cap, a leather belt holder with a row of small glasses at his waist)"
RIZA = "Rıza Bey from the reference (a thin old man in his seventies, white hair, round glasses, brown cardigan over a striped pyjama shirt)"
SOKAK = "a narrow sloping cobbled street of old wooden Istanbul houses with projecting bay windows, dim yellow street lamps, a minaret silhouette far at the end, winter night, 1960s"
GUGUM = "two tall lidded metal güğüm jugs"
M = " Main subject centered in the frame."
PARCA_SINIRI = 300  # seslendirme aracının tek seferde kabul ettiği karakter

REFS = [
    ("R01", "Hero character sheet", "Character sheet of a 14-year-old Istanbul boy, a boza seller's apprentice in the 1960s: thin, dark wool coat a size too big, grey trousers, worn leather shoes, signal red knitted beanie. Front view, side view and back view side by side on a plain light background, full body."),
    ("R02", "Kâzım Usta character sheet", "Character sheet of Kâzım Usta, a broad-shouldered Istanbul street boza seller in his fifties in the 1960s: thick grey moustache, heavy dark wool coat, flat cap, a leather belt holder with a row of small glasses at his waist, carrying two tall lidded metal güğüm jugs. Front view, side view and back view side by side on a plain light background, full body."),
    ("R03", "Street reference", "Empty wide establishing view of " + SOKAK + ". No people."),
    ("R04", "Rıza Bey character sheet", "Character sheet of Rıza Bey, a thin old Istanbul man in his seventies in the 1960s: white hair, round glasses, brown cardigan over a striped pyjama shirt, house slippers. Front view, side view and back view side by side on a plain light background, full body."),
]

CHAPTERS = ["Akşam Karanlığı Düşünce", "Boozaaa!", "Ekşi mi, Tatlı mı?", "Bu Sokak Senin"]

EFEKTLER = [
    ("ruzgar", "Cold winter wind blowing softly through a narrow old stone street at night, steady, no voices, no music.", 20),
    ("adim-kar", "Slow footsteps of two people walking on fresh snow over cobblestones, steady pace, quiet night.", 8),
    ("kapi", "An old wooden front door creaking slowly open, quiet street at night.", 3),
    ("pencere", "An old wooden window being opened, latch clicking, at night.", 2),
    ("dolum", "Thick liquid being poured slowly from a metal jug into a small glass, close up, quiet.", 4),
    ("kikirdama", "A small child giggling softly behind a window, muffled.", 2),
    ("uzak-kopek", "A single dog barking twice far away on a quiet snowy night, then silence.", 3),
]

# (id, chapter, anlatım, görsel tanımı) — görsel: dict(prompt|gorsel, referanslar, kadraj, hareket, atmosfer, klip_prompt, kart, sesler)
S = []


def s(ch, metin, **g):
    S.append({"id": f"S{len(S) + 1:03}", "chapter": ch, "anlatim": metin, **g})


# 1 — Akşam Karanlığı Düşünce
s(1, "Bugün boza, marketin rafında bir şişede bekliyor.", prompt="A modern supermarket shelf under cold white light, a row of plastic bottles of thick beige boza, nobody there. Close-up." + M, hareket="pan-sag")
s(1, "Kimse getirmiyor. Kimse seslenmiyor.", gorsel="S001", kadraj={"x": 0.5, "y": 0.5, "zoom": 1.3}, hareket="zoom-in")
s(1, "Eskiden boza, kış gecelerinde bir sesle gelirdi.", prompt=f"Wide view of {SOKAK}, completely empty, one lit window, the faint glow of a lantern far down the street." + M, referanslar=["R03"], hareket="zoom-in", atmosfer=["sis"], sesler=[{"ad": "ruzgar", "sure": 16}])
s(1, "Uzaktan, sokak sokak. Boozaaa!", gorsel="S003", kadraj={"x": 0.5, "y": 0.45, "zoom": 1.35}, hareket="zoom-in", vurgu="Boozaaa!")
s(1, "Bu kış o sesi taşıyan sensin.", prompt=f"Close-up of {HERO} looking down the dark street, breath steaming, a little nervous." + M, referanslar=["R01", "R03"], atmosfer=["buhar"])
s(1, "İstanbul. Altmışlar. Bir kış akşamı. On dört yaşındasın.", prompt=f"{HERO} standing at the top of {SOKAK}, small figure, early evening blue light." + M, referanslar=["R01", "R03"], hareket="pan-sol")
s(1, "Annen sana kırmızı bir bere örmüş. Karanlıkta kaybolma diye.", prompt=f"Close-up of {HERO} pulling the signal red knitted beanie down over his ears, a warm lit doorway behind him." + M, referanslar=["R01"], hareket="zoom-in")
s(1, "Kâzım Usta'nın kapısının önündesin.", prompt=f"{USTA} standing in the doorway of an old wooden house, warm lamplight behind him, {HERO} waiting on the step." + M, referanslar=["R02", "R01"], atmosfer=["ampul"])
s(1, "Usta iki güğümü ağzına kadar dolduruyor.", prompt=f"Inside a dim kitchen, {USTA} ladling thick beige boza from a large earthenware vat into {GUGUM}, steam in the lamplight." + M, referanslar=["R02"], hareket="zoom-in", atmosfer=["ampul", "buhar"])
s(1, "Beline bardaklığı bağlıyor. Cebine tarçın kutusunu koyuyor.", prompt="Close-up of a man's hands buckling a leather belt holder with a row of small glasses around his waist, a small round tin of cinnamon on the table beside him." + M, referanslar=["R02"], hareket="pan-sag")
s(1, "Sonra feneri yakıp sana uzatıyor. Fener senden.", prompt=f"{USTA} handing a lit old oil lantern to {HERO}, the lantern light on both faces." + M, referanslar=["R02", "R01"], klip_prompt="The lantern flame flickers and the old man slowly hands it to the boy, who takes it with both hands. Camera completely still. Keep the exact illustration style.", atmosfer=["ampul"])
s(1, "İki güğüm, belde bardaklık, tarçın kutusu ve fener. Bozacının bütün yükü bu.", kart={"tur": "liste", "veri": {"baslik": "Bozacının yükü", "ogeler": ["İki güğüm boza", "Belde bardaklık", "Tarçın kutusu", "Fener"]}})
s(1, "Akşam karanlığı düşünce yola çıkıyorsunuz.", prompt=f"From behind: {USTA} carrying {GUGUM} and {HERO} holding the lantern, walking down {SOKAK}." + M, referanslar=["R02", "R01", "R03"], hareket="zoom-in", sesler=[{"ad": "adim-kar", "sure": 6}, {"ad": "ruzgar", "sure": 10, "seviye": 0.15}])

# 2 — Boozaaa!
s(2, "İlk sokakta usta duruyor. Derin bir nefes alıyor.", prompt=f"{USTA} stopping at a corner of {SOKAK}, setting down {GUGUM}, chest rising as he breathes in." + M, referanslar=["R02", "R03"], hareket="zoom-in", atmosfer=["buhar"])
s(2, "Boozaaa!", prompt=f"Close-up of {USTA} calling out with his head tilted back, breath vapour rising into the cold night air, lamplight on his face." + M, referanslar=["R02"], klip_prompt="The man calls out, his chest swelling and a long plume of breath vapour rising into the cold air. Camera completely still. Keep the exact illustration style.", atmosfer=["buhar"], vurgu="Boozaaa!")
s(2, "Ses duvarlara çarpıp sokağın sonuna kadar gidiyor.", gorsel="S003", kadraj={"x": 0.5, "y": 0.5, "zoom": 1.15}, hareket="pan-yukari")
s(2, "Sıra sende, diyor usta.", prompt=f"{USTA} looking down at {HERO}, nodding towards the street, lantern between them." + M, referanslar=["R02", "R01"], hareket="zoom-in")
s(2, "Ağzını açıyorsun. Boo… Sesin ortasında çatallanıyor.", prompt=f"Close-up of {HERO} calling out, eyes squeezed shut, embarrassed, breath vapour in the cold." + M, referanslar=["R01"], atmosfer=["buhar"])
s(2, "Bir pencereden kıkırdama geliyor.", prompt="A lit bay window of an old wooden Istanbul house at night, the small silhouette of a child behind the lace curtain, hand over mouth." + M, referanslar=["R03"], hareket="zoom-in", sesler=[{"ad": "kikirdama", "gecikme": 0.3}])
s(2, "Karnından bağır, diyor usta. Boğazından değil.", prompt=f"{USTA} tapping his own belly with a big hand, explaining to {HERO}, both seen from the side under a street lamp." + M, referanslar=["R02", "R01"], atmosfer=["ampul"])
s(2, "Bir daha deniyorsun. Bu sefer ses biraz daha uzağa gidiyor.", gorsel="S018", kadraj={"x": 0.5, "y": 0.5, "zoom": 1.25}, hareket="zoom-out")
s(2, "Bir kapı aralanıyor.", prompt="An old wooden front door of an Istanbul house opening a crack at night, warm yellow light spilling onto the snowy step." + M, referanslar=["R03"], hareket="zoom-in", sesler=[{"ad": "kapi"}])
s(2, "Bir kadın başını uzatıyor. İki bardak, diyor.", prompt="A middle-aged woman in a knitted shawl leaning out of the half-open door, holding up two fingers, warm light behind her." + M, hareket="zoom-in", atmosfer=["ampul"])
s(2, "Usta güğümü eğiyor. Koyu, kalın boza bardağa yavaşça akıyor.", prompt="Close-up of a metal güğüm jug tilted over a small glass, thick beige boza pouring slowly into it, lantern light." + M, klip_prompt="The thick boza pours slowly from the jug and fills the glass. Camera completely still. Keep the exact illustration style.", sesler=[{"ad": "dolum"}])
s(2, "Tarçın serpme işi senin.", prompt=f"Close-up of the hands of {HERO} sprinkling cinnamon from a small round tin onto two glasses of boza." + M, referanslar=["R01"], hareket="zoom-in")
s(2, "Fazla koyuyorsun. Kadın gülümsüyor. Bol olsun, diyor.", gorsel="S025", kadraj={"x": 0.5, "y": 0.5, "zoom": 1.3}, hareket="zoom-in")
s(2, "Usta bir avuç leblebi ekliyor. Bozanın yanında leblebi olmazsa olmaz.", prompt="Close-up of two glasses of thick boza dusted with cinnamon, a small handful of roasted yellow chickpeas (leblebi) on top, on a saucer, lantern light." + M, hareket="pan-sag")

# 3 — Ekşi mi, Tatlı mı?
s(3, "Rıza Bey'in kapısı her akşam aynı saatte açılıyor.", prompt=f"{RIZA} standing in his open doorway, waiting, a glass in his hand." + M, referanslar=["R04"], hareket="zoom-in", sesler=[{"ad": "kapi", "seviye": 0.15}])
s(3, "Yaşlı adam bardağını iki eliyle tutuyor.", prompt=f"Close-up of {RIZA} holding a glass of boza with both hands, steam from his breath." + M, referanslar=["R04"], atmosfer=["buhar"])
s(3, "Ekşi mi, tatlı mı, bilemiyorsun.", prompt=f"Close-up of {HERO} taking a small sip from a glass of boza, puzzled face." + M, referanslar=["R01"], hareket="zoom-in")
s(3, "İkisi birden, diyor Rıza Bey. Boza öyledir.", gorsel="S028", kadraj={"x": 0.5, "y": 0.45, "zoom": 1.25}, hareket="zoom-in")
s(3, "Vefa'daki bozacı dükkânı bin sekiz yüz yetmiş altıda açılmış. Hâlâ açık.", kart={"tur": "zaman-cizgisi", "veri": {"bas": "1876", "son": "Bugün", "etiket": "Vefa'daki bozacı dükkânı"}})
s(3, "Atatürk'ün içtiği bardak orada. Camın arkasında duruyor.", prompt="A small old glass displayed inside a wall showcase in an old boza shop with marble counters and dark wooden walls, soft light." + M, hareket="zoom-in", atmosfer=["toz"])
s(3, "Rıza Bey anlatmayı sever. Evliya Çelebi'nin zamanında İstanbul'da üç yüz boza dükkânı varmış.", prompt="A bustling 17th-century Ottoman Istanbul street lined with small boza shops, men in kaftans and turbans drinking from bowls, warm painted daylight." + M, hareket="pan-sag")
s(3, "Usta seni dürtüyor. Hikâye bedava, boza değil.", prompt=f"{USTA} nudging {HERO} with an elbow, a half smile under his moustache, {RIZA} in the doorway behind them." + M, referanslar=["R02", "R01", "R04"])
s(3, "Bardağı geri alıyorsun. Dibinde bir leblebi kalmış.", prompt="Close-up of an empty small glass with a thin beige film and one roasted chickpea at the bottom, held in a boy's hand." + M, referanslar=["R01"], hareket="zoom-in")

# 4 — Bu Sokak Senin
s(4, "Gece ilerledikçe kar başlıyor.", prompt=f"Wide view of {SOKAK}, snow beginning to fall, the usta and the young apprentice as two small figures with a lantern far away." + M, referanslar=["R03", "R01"], hareket="zoom-in", atmosfer=["kar"], sesler=[{"ad": "ruzgar", "sure": 30}])
s(4, "Güğümler hafifliyor. Ayakların ağırlaşıyor.", prompt=f"Close-up of the worn shoes of {HERO} and the boots of the usta stepping through fresh snow on cobblestones, the bottom of a güğüm swinging." + M, referanslar=["R01"], hareket="pan-sag", atmosfer=["kar"], sesler=[{"ad": "adim-kar"}])
s(4, "Bir köpek uzaktan havlıyor, sonra vazgeçiyor.", prompt="A stray dog sitting under a street lamp at the end of a snowy cobbled street, looking up, snow falling." + M, referanslar=["R03"], atmosfer=["kar"], sesler=[{"ad": "uzak-kopek", "seviye": 0.12}])
s(4, "Son sokağın başında usta duruyor. Bu sokak senin, diyor.", prompt=f"{USTA} stopping at the top of a dark snowy street and pointing down it, {HERO} beside him holding the lantern." + M, referanslar=["R02", "R01", "R03"], hareket="zoom-in", atmosfer=["kar"])
s(4, "Fener elinde. Kar yüzüne değiyor.", prompt=f"Close-up of {HERO} holding the lantern up, snowflakes on his red beanie and cheeks." + M, referanslar=["R01"], atmosfer=["kar"])
s(4, "Derin bir nefes alıyorsun. Karnından.", gorsel="S041", kadraj={"x": 0.5, "y": 0.45, "zoom": 1.3}, hareket="zoom-in", atmosfer=["kar"])
s(4, "Boozaaa! Bu sefer ses çatallanmıyor.", prompt=f"{HERO} calling out down the snowy street with his head back, lantern raised, breath vapour rising, snow falling." + M, referanslar=["R01", "R03"], klip_prompt="The boy calls out, breath vapour rising, snow falling steadily around him and the lantern swaying slightly. Camera completely still. Keep the exact illustration style.", atmosfer=["kar"], vurgu="Boozaaa!")
s(4, "Pencereler birer birer yanıyor.", prompt="A row of old wooden Istanbul houses with bay windows at night in falling snow, windows lighting up one after another." + M, referanslar=["R03"], hareket="pan-sol", atmosfer=["kar"], sesler=[{"ad": "pencere", "gecikme": 1.0, "seviye": 0.15}])
s(4, "Bir pencerede küçük bir çocuk. Senin sesini taklit ediyor. Boo…", gorsel="S019", kadraj={"x": 0.5, "y": 0.5, "zoom": 1.3}, hareket="zoom-in")
s(4, "Usta bir şey demiyor. Sadece bıyığının altından gülüyor.", prompt=f"Close-up of {USTA} in falling snow, a faint smile under his thick moustache, looking at the boy off-frame." + M, referanslar=["R02"], hareket="zoom-in", atmosfer=["kar"])
s(4, "Bugün boza bir şişede bekliyor. O kış bir sesle gelirdi. Senin sesinle.", gorsel="S043", kadraj={"x": 0.5, "y": 0.5, "zoom": 1.2}, hareket="zoom-out", atmosfer=["kar"])
s(4, "Sen olsan bu sokakları kaç gece yürürdün? Yorumlarda yaz. Başka bir unutulmuş mesleği yaşamak istersen, abone ol.", gorsel="S037", hareket="zoom-out", atmosfer=["kar"])


# ElevenLabs (eleven_v3/v4) ses etiketleri: anlatıcı sakin kalır, duygu yalnız gereken yerde.
# Değer bir metinse sahnenin başına eklenir; (eski, yeni) ise metnin içinde değiştirilir.
# Etiketler yalnız senaryo.md'deki ElevenLabs metnine girer; sahneler.json (hizalama) temiz kalır.
DUYGU = {
    "S001": "[calm]",
    "S003": "[softly]",
    "S004": ("Boozaaa!", "[shouting from far away] Boozaaa!"),
    "S005": "[warmly]",
    "S007": "[gently]",
    "S011": ("Fener senden.", "[quietly] Fener senden."),
    "S014": "[slowly]",
    "S015": ("Boozaaa!", "[shouting] Boozaaa!"),
    "S017": "[encouraging]",
    "S018": ("Boo…", "[voice cracking] Boo… [embarrassed]"),
    "S019": "[amused]",
    "S020": "[firmly]",
    "S023": "[softly]",
    "S026": "[chuckles]",
    "S029": "[softly]",
    "S031": "[warmly]",
    "S035": "[playful]",
    "S037": "[quietly]",
    "S038": "[tired]",
    "S040": "[seriously]",
    "S042": ("Karnından.", "[inhales deeply] Karnından."),
    "S043": [("Boozaaa!", "[shouting] Boozaaa!"), ("Bu sefer", "[proudly] Bu sefer")],
    "S045": ("Boo…", "[childlike, voice cracking] Boo…"),
    "S046": "[warmly]",
    "S047": "[softly, nostalgic]",
    "S048": "[warm, conversational]",
}

# Gemini 3.8 TTS satır içi olaylar: açılı parantez, yalnız belgelenmiş olanlar
# (<short pause>, <sigh>, <laugh>, <gasp>, <cough>; ai.google.dev speech-generation). Duygu Style talimatında.
GEMINI = {
    "S004": ("Boozaaa!", "<short pause> Boozaaa!"),
    "S014": ("Derin bir nefes alıyor.", "Derin bir nefes alıyor. <short pause>"),
    "S018": ("Boo…", "Boo… <short pause>"),
    "S026": ("Fazla koyuyorsun.", "Fazla koyuyorsun. <laugh>"),
    "S032": ("Hâlâ açık.", "<short pause> Hâlâ açık."),
    "S035": ("boza değil.", "boza değil. <laugh>"),
    "S038": ("Ayakların", "<sigh> Ayakların"),
    "S042": ("Karnından.", "<short pause> Karnından."),
    "S043": ("Bu sefer", "<short pause> Bu sefer"),
    "S046": ("gülüyor.", "gülüyor. <short pause>"),
    "S047": ("Bugün boza", "<sigh> Bugün boza"),
}


def _uygula(metin: str, d) -> str:
    for eski, yeni in d if isinstance(d, list) else [d]:
        assert eski in metin, f"'{eski}' metinde yok"
        metin = metin.replace(eski, yeni, 1)
    return metin


def gemini_etiketli(x: dict) -> str:
    return _uygula(x["anlatim"], GEMINI[x["id"]]) if x["id"] in GEMINI else x["anlatim"]


def etiketli(x: dict) -> str:
    d, metin = DUYGU.get(x["id"]), x["anlatim"]
    if d is None:
        return metin
    if isinstance(d, str):
        return f"{d} {metin}"
    for eski, yeni in d if isinstance(d, list) else [d]:
        assert eski in metin, f"{x['id']}: '{eski}' metinde yok"
        metin = metin.replace(eski, yeni, 1)
    return metin


def uret(klasor: Path) -> None:
    bolum = {
        "bolum": "02-istanbul-bozaci-1960lar",
        "baslik": "60'larda İstanbul'da Bozacı Olsaydın?",
        "damga": "1960'LAR · İSTANBUL",
        "dil": "tr",
        "chapters": [{"no": i + 1, "baslik": b} for i, b in enumerate(CHAPTERS)],
        "kahraman": {"tanim": "the young apprentice", "esya": "knitted beanie", "referans": "R01"},
        "referanslar": [{"id": i, "ad": a, "prompt": p} for i, a, p in REFS],
        "efektler": [{"ad": a, "prompt": p, "sure": sn} for a, p, sn in EFEKTLER],
        "sahneler": S,
        "aciklama": {
            "giris": "1960'lar, İstanbul, bir kış gecesi. Kâzım Usta feneri sana uzatıyor. İki güğüm, belde bardaklık, tarçın kutusu. Sıra sende: Boozaaa!",
            "karakterler": "Bu sefer bozacı çırağı sensin. Sesin çatallanacak, tarçını fazla koyacaksın, Rıza Bey'in hikâyelerini dinleyeceksin ve karlı bir gecede son sokağı tek başına yürüyeceksin.",
            "soru": "Sizin mahallenize bozacı gelir miydi? Yorumlarda anlatın.",
        },
        "etiketler": ["bozacı", "boza", "eski istanbul", "60'lar", "eski meslekler", "kış geceleri", "sokak satıcıları"],
    }
    (klasor / "sahneler.json").write_text(json.dumps(bolum, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    kelime = sum(len(x["anlatim"].split()) for x in S)
    satir = [f"# Senaryo — {bolum['baslik']}", "", "- Dil: Türkçe · ikinci tekil şahıs · şimdiki zaman",
             "- Kahraman: 14 yaşında bozacı çırağı; imza eşyası annesinin ördüğü kırmızı bere",
             f"- Kelime: {kelime} (~{kelime / 120:.1f} dk @120 kelime/dk)", ""]
    for no, ad in enumerate(CHAPTERS, 1):
        satir += [f"## {no}. {ad}", ""] + [f"- **{x['id']}** {x['anlatim']}" for x in S if x["chapter"] == no] + [""]
    bloklar = [" ".join(x["anlatim"] for x in S if x["chapter"] == ch) for ch in range(1, len(CHAPTERS) + 1)]
    tam = " [long pause] ".join(bloklar)
    satir += ["## Okunacak metin (ElevenLabs'e yapıştırılır)", "",
              f"Tek parça ({len(tam)} karakter). Chapter sınırlarında `[long pause]` var. Kaydı `ses/anlatim.mp3` olarak koy.", "",
              "```", tam, "```", ""]
    eblok = [" ".join(etiketli(x) for x in S if x["chapter"] == ch) for ch in range(1, len(CHAPTERS) + 1)]
    etam = " [long pause] ".join(eblok)
    satir += ["## ElevenLabs — duygu etiketli metin", "",
              "Model `eleven_v3`/`eleven_v4` (ses etiketlerini destekleyen). Köşeli parantezdeki İngilizce etiketler okunmaz, ses tonunu yönlendirir. "
              f"Tek parça {len(etam)} karakter; çok uzun gelirse aşağıdaki chapter parçalarını sırayla `ses/01.mp3` … `ses/{len(eblok):02}.mp3` olarak kaydet "
              "(o zaman `anlatim.mp3` koyma; tek parçaysa yalnız `anlatim.mp3`).", "",
              "```", etam, "```", ""]
    for n, t in enumerate(eblok, 1):
        satir += [f"### Chapter {n} → `ses/{n:02}.mp3` · {len(t)} karakter", "", "```", t + (" [long pause]" if n < len(eblok) else ""), "```", ""]
    gstil = ("Warm, close-mic documentary narrator telling a story in natural Istanbul Turkish, at a lively, natural conversational pace "
             "(not slow, not dragging); brief pauses at sentence ends and a longer pause between scenes. Shout every 'Boozaaa!' long and loud "
             "like a street vendor (the first one sounds far away). On the first 'Boo…' let the voice crack, embarrassed; the last 'Boo…' is a "
             "small child's imitation. Say 'Fazla koyuyorsun' and 'Hikâye bedava, boza değil' with a light smile. The ending soft and nostalgic, "
             "the final question warm and conversational.")
    gblok = [" ".join(gemini_etiketli(x) for x in S if x["chapter"] == ch) for ch in range(1, len(CHAPTERS) + 1)]
    gtam = "\n\n<short pause> <short pause>\n\n".join(gblok)  # chapter arası daha uzun duraklama; köşeli etiket yok (Gemini onları okur)
    satir += ["## Gemini TTS (Google AI Studio) — etiketsiz metin", "",
              "Gemini köşeli parantezli ElevenLabs etiketlerini (`[quietly]` gibi) **yüksek sesle okur**. Duygu bu yüzden metinde değil, "
              "**Style** kutusundaki talimatta. Metinde yalnız Gemini'nin kendi `<...>` olay etiketleri var: `<short pause>`, `<sigh>`, `<laugh>` "
              "(belgelenmiş olanlar; kutuya `<` yazınca tam liste çıkar). Bir etiket yüksek sesle okunursa onu silip yeniden üret.", "",
              "**Style kutusuna:**", "", "```", gstil, "```", "", "**Metin kutusuna:**", "", "```", gtam, "```", ""]
    # sahne sınırlarından, chapter'ı aşmadan ≤ PARCA_SINIRI karakterlik parçalar
    parcalar = []
    for ch in range(1, len(CHAPTERS) + 1):
        cur = ""
        for x in (x for x in S if x["chapter"] == ch):
            aday = (cur + " " + x["anlatim"]).strip()
            if cur and len(aday) > PARCA_SINIRI:
                parcalar.append((ch, cur))
                cur = x["anlatim"]
            else:
                cur = aday
        parcalar.append((ch, cur))
    assert all(len(t) <= PARCA_SINIRI for _, t in parcalar), "tek sahne parça sınırını aşıyor"
    satir += [f"## {PARCA_SINIRI} karakterlik parçalar", "",
              f"Her parçayı ayrı seslendir ve `ses/01.mp3`, `ses/02.mp3` … diye sırayla kaydet (o zaman `anlatim.mp3` koyma). Motor parçaları sırayla birleştirip aralarına kısa sessizlik ekler. Chapter sonu olan parçadan sonra bir nefes daha bekle.", ""]
    for n, (ch, t) in enumerate(parcalar, 1):
        son = n == len(parcalar) or parcalar[n][0] != ch
        satir += [f"### {n:02} → `ses/{n:02}.mp3` · {len(t)} karakter · chapter {ch}{' (chapter sonu)' if son else ''}", "", "```", t, "```", ""]
    (klasor / "senaryo.md").write_text("\n".join(satir), encoding="utf-8")
    print(f"sahne {len(S)} · benzersiz görsel {sum(1 for x in S if 'prompt' in x)} · klip {sum(1 for x in S if 'klip_prompt' in x)} · kart {sum(1 for x in S if 'kart' in x)} · efekt {len(EFEKTLER)} · kelime {kelime} · {len(tam)} karakter")


if __name__ == "__main__":
    uret(Path(sys.argv[1]))
