"""Pilot bölümün tek kaynağı: senaryo + sahne listesi.

Her satır bir sahne: (metin, görsel)
görsel:
  P(anahtar, prompt, refs=[], hareket=None, atmosfer=None, klip=None)  yeni görsel
  C(anahtar, x, y, zoom, hareket=None)                                    önceki görselin yeniden kadrajı
  K(tur, veri)                                                             bilgi kartı
"""
import json, re, sys
from pathlib import Path

HERO = "the young milkman from the reference (19, slim, dark overcoat, peaked cap, signal red knitted scarf)"
REG = "Reg from the reference (stocky milkman in his fifties, grey moustache, dark jacket, peaked cap)"
DUNN = "Mrs Dunn from the reference (tiny 81-year-old woman, white hair in a bun, grey cardigan)"
CAMP = "Mrs Campbell from the reference (Jamaican-born nurse in her thirties, navy cape over a white uniform)"
PIKE = "Mr Pike from the reference (tall thin foreman, brown warehouse coat, clipboard)"
DEN = "Dennis from the reference (skinny 13-year-old boy, oversized grey jumper, no scarf, cap too big)"
MUM = "the young man's mother (forties, floral apron, hair in curlers)"
STREET = "a narrow street of identical two-storey brick terraced houses in Hackney, East London, 1962"
FLOAT = "a small three-wheeled electric milk float with an open cab, loaded with wire crates of glass pint bottles with silver foil caps"


def P(k, prompt, refs=(), hareket=None, atmosfer=None, klip=None):
    return {"t": "P", "k": k, "prompt": prompt + " Main subject centered in the frame.", "refs": list(refs), "hareket": hareket, "atmosfer": atmosfer, "klip": klip}


def C(k, x=0.5, y=0.5, zoom=1.4, hareket=None, atmosfer=None):
    return {"t": "C", "k": k, "kadraj": {"x": x, "y": y, "zoom": zoom}, "hareket": hareket, "atmosfer": atmosfer}


def K(tur, veri):
    return {"t": "K", "kart": {"tur": tur, "veri": veri}}


CHAPTERS = [
    "Before You Woke Up",
    "You'll Grow Into It",
    "You Don't Need the Book",
    "Little Thieves",
    "Read Every Note Twice",
    "They Know It's Friday",
    "Extra Pint, Just in Case",
    "The Milk Stands Up",
    "Thank the Boy With the Red Scarf",
    "People Will Always Want It at the Door",
    "Everybody Gets One",
    "One for the New Boy",
]

R = ["R01", "R02", "R03", "R04", "R05", "R06"]  # hero, reg, dunn, campbell, pike, dennis
R_HERO, R_REG, R_DUNN, R_CAMP, R_PIKE, R_DEN, R_STREET, R_DEPOT = "R01", "R02", "R03", "R04", "R05", "R06", "R07", "R08"

S = {}  # chapter -> list of (text, vis)
S[1] = [
    ("Today, your milk waits in a fridge you walk past without looking.", P("fridge", "A modern supermarket chilled aisle at night, rows of plastic milk jugs under cold white light, nobody there. Wide shot.", hareket="pan-sag")),
    ("Nobody brings it. Nobody knows your name.", C("fridge", 0.55, 0.5, 1.5, "zoom-in")),
    ("In 1962, it came to your door before you woke up.", P("step_dawn", "Close-up of a worn stone doorstep of a terraced house at first light, two glass pint bottles with silver foil caps waiting beside a dark green front door with a brass letterbox. Frost on the step.", [R_STREET], atmosfer=["buhar"])),
    ("On every step in the street. On every street.", P("street_wide_dawn", f"Wide shot of {STREET} at first light, a pair of milk bottles on every doorstep down the whole row, chimneys smoking, wet cobbles.", [R_STREET], "pan-sag")),
    ("Left on the step by someone you never saw.", P("silhouette", f"A lone milkman seen from behind walking away down {STREET} in the dark, carrying a crate, lit by one street lamp. Only a red scarf shows colour.", [R_HERO, R_STREET], "zoom-out", ["ampul"])),
    ("A clink of glass. Footsteps. Then nothing.", C("silhouette", 0.5, 0.55, 1.5, "zoom-in", ["ampul"])),
    ("This time, you're the one who leaves it.", P("hero_intro", f"Medium shot of {HERO} standing beside {FLOAT} on {STREET} before dawn, breath visible in the cold air, looking down the street.", [R_HERO, R_STREET], "zoom-in", ["buhar"])),
]
S[2] = [
    ("March 1962. Hackney, East London. You are nineteen, and it is still dark.", K("takvim", {"ay": "March", "yil": 1962})),
    ("Your mother has knitted you a red scarf for the cold.", P("mum_scarf", f"A small 1962 kitchen lit by a single bulb before dawn. {MUM} wraps a signal red knitted scarf around the neck of {HERO}. Kettle on the gas stove, steam.", [R_HERO], atmosfer=["ampul", "buhar"])),
    ("She says it's so the dogs can see you coming.", C("mum_scarf", 0.45, 0.45, 1.5, "zoom-in", ["ampul"])),
    ("You walk to the dairy depot through streets that are still asleep.", P("walk_dark", f"{HERO} walking alone along {STREET} in the dark, hands in pockets, every window dark, one street lamp.", [R_HERO, R_STREET], "pan-sag", ["ampul"])),
    ("The only other people awake are bakers, and men coming home from the night shift.", P("night_shift", f"Two tired factory workers in caps and donkey jackets walking home along {STREET} in the dark, lunch tins under their arms.", [R_STREET], "pan-sol", ["ampul"])),
    ("The gates are already open.", P("depot_gate", "Tall iron gates of a dairy depot standing open at night, a yard beyond lit by bare bulbs, crates stacked high. Wide shot.", [R_DEPOT], "zoom-in", ["ampul"])),
    ("Rows of floats sit in the yard, plugged in all night.", P("depot_floats", f"Wide shot of a dairy depot yard at night: a long row of {FLOAT}s parked side by side, thick charging cables running to the wall, men loading crates.", [R_DEPOT], "pan-sag", ["ampul"])),
    ("They don't roar like a lorry. They hum.", P("float_close", "Close-up of the front of an electric milk float at night, round headlamp glowing, crates of bottles behind, a thin charging cable plugged in.", [R_DEPOT], "zoom-in", ["ampul"], klip="The headlamp flickers on and the float shudders very slightly as it powers up. Camera completely still. Keep the exact illustration style.")),
    ("Glass rattles in a hundred crates at once.", P("crates_close", "Close-up of stacked wire crates full of glass pint bottles with silver foil caps, gleaming under a bare bulb.", [R_DEPOT], "pan-yukari", ["ampul"])),
    ("Men in caps shout numbers to each other across the yard.", C("depot_floats", 0.6, 0.5, 1.4, "pan-sol", ["ampul"])),
    ("Nobody tells you what the numbers mean.", C("crates_close", 0.5, 0.5, 1.3, "zoom-out", ["ampul"])),
    ("The yard smells of wet concrete and cold milk.", C("depot_floats", 0.35, 0.6, 1.5, "zoom-out", ["ampul"])),
    ("Mr Pike, the foreman, hands you a cap that is one size too big.", P("pike_cap", f"{PIKE} handing a peaked cap to {HERO} in the depot yard at night. The cap is clearly too big.", [R_PIKE, R_HERO, R_DEPOT], atmosfer=["ampul"])),
    ("You'll grow into it, he says. Or you won't.", C("pike_cap", 0.4, 0.4, 1.5, "zoom-in", ["ampul"])),
    ("He doesn't look up from his clipboard.", C("pike_cap", 0.3, 0.45, 1.8, "sabit", ["ampul"])),
    ("Then he points across the yard. That's Reg. You're with Reg.", P("reg_intro", f"{REG} lifting a crate of bottles onto {FLOAT} in the depot yard at night, seen across the yard.", [R_REG, R_DEPOT], "zoom-in", ["ampul"])),
    ("Reg is loading crates as if they weigh nothing.", C("reg_intro", 0.5, 0.45, 1.5, "zoom-in", ["ampul"])),
    ("He looks at your cap. He looks at your scarf.", P("reg_look", f"{REG} looking {HERO} up and down beside the float, arms folded. Medium shot.", [R_REG, R_HERO, R_DEPOT], atmosfer=["ampul"])),
    ("Get in, he says. Mind the crates.", C("reg_look", 0.55, 0.45, 1.4, "zoom-in", ["ampul"])),
]
S[3] = [
    ("Reg has worked this round for twenty years.", P("reg_drive", f"{REG} driving {FLOAT} standing up in the open cab, one hand on the tiller, rolling down {STREET} in the dark.", [R_REG, R_STREET], "pan-sag", ["ampul"])),
    ("He hands you the order book.", P("book_hand", "Close-up of a weathered hand passing a thick hard-backed order book with a rubber band around it to a younger gloved hand. Night.", [R_REG, R_HERO])),
    ("Then he takes it straight back.", C("book_hand", 0.6, 0.5, 1.4, "zoom-in")),
    ("You don't need the book, he says. You need the street.", P("reg_street", f"{REG} pointing down {STREET} from the float, {HERO} beside him following his gaze. Dark, a few lit windows.", [R_REG, R_HERO, R_STREET], "zoom-in", ["ampul"])),
    ("The float moves at walking pace.", P("float_walk", f"Wide shot: {FLOAT} creeping along {STREET} in the dark, {REG} driving standing, {HERO} walking beside it carrying a crate.", [R_REG, R_HERO, R_STREET], "pan-sag", ["ampul"], klip="The float rolls slowly forward from left to right and the young man walks beside it carrying the crate. Camera static. Keep the exact illustration style.")),
    ("You walk beside it with a crate in each hand.", C("float_walk", 0.55, 0.55, 1.5, "pan-sag", ["ampul"])),
    ("The glass is cold through your gloves.", P("gloves_crate", "Close-up of two gloved hands gripping the wire handle of a crate of glass milk bottles, breath vapour in the cold air.", [R_HERO], atmosfer=["buhar"])),
    ("Your breath hangs in front of you like smoke.", C("gloves_crate", 0.5, 0.35, 1.5, "zoom-in", ["buhar"])),
    ("Reg calls out the houses without looking at them.", C("reg_drive", 0.45, 0.45, 1.5, "zoom-in", ["ampul"])),
    ("Number two, one pint. Number four, two. Number six, a half.", P("houses_numbers", f"Low angle view along the doorsteps of {STREET} at night, front doors receding into darkness, one step lit by a street lamp.", [R_STREET], "pan-sag", ["ampul"])),
    ("He hasn't opened the book in years.", C("book_hand", 0.5, 0.5, 1.2, "zoom-out")),
    ("Every house tells you what it wants.", P("doorsteps_row", f"A row of doorsteps along {STREET} at night: some with one empty bottle, some with two, one with a rolled note in a bottle neck.", [R_STREET], "pan-sag", ["ampul"])),
    ("One empty bottle on the step means one pint.", C("doorsteps_row", 0.3, 0.6, 1.8, "zoom-in", ["ampul"])),
    ("Two empties mean two.", C("doorsteps_row", 0.55, 0.6, 1.8, "zoom-in", ["ampul"])),
    ("A note rolled into the neck means read me.", P("note_neck", "Close-up of a paper note rolled up and pushed into the neck of an empty milk bottle on a stone step, lit by a street lamp.", [], "zoom-in", ["ampul"])),
    ("At number fourteen, the note says two extra today, please.", P("note_read", f"Close-up over the shoulder of {HERO} unrolling a small handwritten note under a street lamp. The writing is not legible.", [R_HERO], "zoom-in", ["ampul"])),
    ("Grandson visiting.", C("note_read", 0.55, 0.5, 1.6, "sabit", ["ampul"])),
    ("You set down three.", P("set_three", "Close-up of a gloved hand setting a third glass pint bottle down beside two others on a stone doorstep, beside a dark green door.", [R_HERO], klip="The gloved hand sets the third bottle down gently and withdraws out of frame. Camera completely still. Keep the exact illustration style.")),
    ("Reg picks one back up without a word.", P("reg_takes", f"{REG} bending down and picking one milk bottle back up from a doorstep, {HERO} watching, confused.", [R_REG, R_HERO], atmosfer=["ampul"])),
    ("Two extra, he says. Not three. Mrs Dunn counts.", C("reg_takes", 0.4, 0.4, 1.5, "zoom-in", ["ampul"])),
    ("At the corner, the bakery lights are already on.", P("bakery_out", f"A small corner bakery at the end of {STREET} before dawn, warm yellow light spilling from the window onto the pavement, steam on the glass.", [R_STREET], "zoom-in", ["ampul", "buhar"])),
    ("Reg sends you in to ask for a long weight.", P("reg_send", f"{REG} on the float gesturing towards the bakery door, {HERO} nodding seriously.", [R_REG, R_HERO], atmosfer=["ampul"])),
    ("The baker nods. He tells you to stand by the counter.", P("baker", f"Inside a small 1962 bakery: a big baker in a white apron and flour-dusted arms leaning on the counter, {HERO} standing stiffly by the counter, trays of loaves behind.", [R_HERO], atmosfer=["ampul", "toz"])),
    ("So you stand there.", C("baker", 0.65, 0.5, 1.5, "sabit", ["ampul", "toz"])),
    ("The bread comes out of the oven. The clock ticks.", P("bakery_clock", "Close-up of a round wall clock above trays of fresh bread in a bakery, warm steam rising.", [], "zoom-in", ["buhar"])),
    ("After five minutes, he asks if that was long enough.", C("baker", 0.35, 0.45, 1.6, "zoom-in", ["ampul", "toz"])),
    ("Outside, Reg is laughing so hard the float shakes.", P("reg_laugh", f"{REG} doubled over with laughter in the cab of {FLOAT} outside the bakery, slapping the side of the float.", [R_REG], "zoom-in", ["ampul"])),
    ("Everybody gets one, he says.", C("reg_laugh", 0.5, 0.45, 1.5, "zoom-in", ["ampul"])),
]
S[4] = [
    ("By the time you reach the last street, the sky has gone grey.", P("grey_sky", f"Wide shot of {STREET} at grey dawn, the first lights coming on in windows, the milk float small in the distance.", [R_STREET], "pan-sag")),
    ("Curtains move. Doors open a crack.", P("door_crack", "A front door of a terraced house opening a crack at dawn, a hand in a dressing-gown sleeve reaching down for the milk bottles on the step.", [R_STREET], klip="The door opens a few inches and a hand reaches down and lifts one bottle inside. Camera completely still. Keep the exact illustration style.")),
    ("A hand takes the milk inside, and the door closes again.", C("door_crack", 0.5, 0.6, 1.4, "zoom-in")),
    ("At number thirty, a small blue bird is sitting on a bottle.", P("bluetit", "A blue tit perched on top of a glass milk bottle on a doorstep at dawn, pecking at the silver foil cap. Close-up.", [], "zoom-in", klip="The blue tit pecks twice at the foil cap and tears it open. Camera completely still. Keep the exact illustration style.")),
    ("It has pecked straight through the foil.", P("foil_hole", "Extreme close-up of a torn silver foil milk bottle cap with a small hole pecked through it, cream visible inside.", [], "zoom-in")),
    ("It's drinking the cream off the top.", C("bluetit", 0.5, 0.4, 1.6, "zoom-in")),
    ("Reg waves his cap at it. Little thieves, he says.", P("reg_cap_wave", f"{REG} waving his cap at a small blue bird that flutters up from a milk bottle on a doorstep.", [R_REG], "zoom-out")),
    ("The birds are famous.", C("bluetit", 0.5, 0.5, 1.2, "zoom-out")),
    ("Scientists wrote them up in 1949.", P("scientist", "A 1940s scientist's desk with a stack of pecked milk bottle foil caps pinned to cards, a pair of binoculars and a bird book, lamplight. No legible text.", [], "pan-sag", ["ampul"])),
    ("Blue tits all over Britain had learned how to open milk bottles.", P("bluetits_many", "Several blue tits perched on milk bottles along a row of doorsteps of terraced houses, morning light.", [R_STREET], "pan-sag")),
    ("Reg has his own answer.", C("reg_cap_wave", 0.5, 0.45, 1.4, "zoom-in")),
    ("Behind the gate, he says. Not on top of it.", P("behind_gate", f"Close-up of {HERO}'s gloved hand placing two milk bottles behind a low iron front gate, out of sight of the street.", [R_HERO])),
    ("By eight, the float is light, and so are your arms.", P("float_empty", f"{FLOAT} with mostly empty crates parked by the kerb in grey daylight, {HERO} stretching his tired arms, {REG} pouring tea from a flask.", [R_HERO, R_REG, R_STREET], "zoom-in")),
    ("Back at the depot, you count the empties in.", P("count_empties", "Wire crates of empty milk bottles being stacked back in a dairy depot in morning light, a man ticking a clipboard.", [R_DEPOT], "pan-sag")),
    ("Mr Pike ticks his clipboard. Not bad, he says. For a first day.", C("pike_cap", 0.3, 0.45, 1.6, "zoom-in", ["ampul"])),
    ("You sleep through the afternoon in your clothes.", P("sleep_afternoon", f"{HERO} asleep fully dressed on a narrow bed in a small bedroom in afternoon light, boots still on, the red scarf hanging on the bedpost.", [R_HERO], "zoom-in", ["toz"])),
]
S[5] = [
    ("By the end of the first week, you know Reg's rules by heart.", K("liste", {"baslik": "Reg's rules", "ogeler": ["Never wake a house", "Behind the gate, not on it", "Read every note twice", "Friday: collect. Never chase."]})),
    ("Never rattle a crate under a baby's window.", P("quiet_crate", f"{HERO} setting a crate down very slowly and carefully beneath a window with a pram parked outside, in the dark.", [R_HERO, R_STREET], "zoom-in", ["ampul"])),
    ("Never leave milk where the sun will find it.", P("shade_bottle", "Two milk bottles in cool shadow inside a porch while bright sunlight falls on the step outside. Close-up.", [])),
    ("Read every note twice.", P("hero_note", f"{HERO} reading a small note under a street lamp, holding it close.", [R_HERO], "zoom-in", ["ampul"])),
    ("Because the notes are never just about milk.", C("hero_note", 0.55, 0.5, 1.6, "zoom-in", ["ampul"])),
    ("One says the dog is poorly, please don't whistle.", P("note_dog", "Close-up of a small folded note tucked under an empty milk bottle beside an enamel dog bowl on a doorstep at dawn. The writing is not legible.", [], "zoom-in")),
    ("One says gone to my sister's, no milk till Thursday.", C("note_neck", 0.5, 0.5, 1.2, "sabit", ["ampul"])),
    ("One just says thank you, with a shilling folded inside.", P("note_shilling", "Close-up of a folded paper note opened in a gloved palm with a pre-decimal British shilling coin inside, dawn light. The writing is not legible.", [R_HERO], "zoom-in")),
    ("And on Friday, you collect. You never chase.", C("hero_note", 0.5, 0.45, 1.5, "zoom-out", ["ampul"])),
    ("You learn the street by its sounds.", C("street_wide_dawn", 0.5, 0.5, 1.3, "pan-sol")),
    ("A cough behind one door. A radio behind another.", P("window_radio", "A terraced house window at dawn with a warm-lit kitchen inside, a small radio on the sill, a man shaving in a vest.", [R_STREET], "zoom-in", ["ampul"])),
    ("A dog that barks at Reg and never at you.", P("dog_gate", f"A scruffy terrier behind a low gate barking at {REG} while ignoring {HERO} who stands beside him smiling.", [R_REG, R_HERO], "zoom-in")),
    ("It must be the scarf.", C("dog_gate", 0.6, 0.45, 1.6, "zoom-in")),
    ("Mrs Campbell at number twenty-two works nights at the hospital.", P("campbell_walk", f"{CAMP} walking home along {STREET} at dawn, tired, handbag on her arm.", [R_CAMP, R_STREET], "pan-sag")),
    ("She comes home just as you arrive.", C("campbell_walk", 0.5, 0.45, 1.5, "zoom-in")),
    ("Some mornings, she hands you a cup of tea over the gate.", P("tea_gate", f"{CAMP} handing a steaming cup of tea over a low front gate to {HERO} at dawn.", [R_CAMP, R_HERO, R_STREET], "zoom-in", ["buhar"], klip="Mrs Campbell holds out the cup of tea and the young milkman takes it with both hands. Steam rises. Camera static. Keep the exact illustration style.")),
    ("You drink it standing up. Reg says that's the only way.", C("tea_gate", 0.6, 0.45, 1.6, "zoom-in", ["buhar"])),
]
S[6] = [
    ("Friday is collecting night.", P("friday_night", f"{STREET} in the evening, street lamps lit, windows glowing, {HERO} walking from door to door.", [R_HERO, R_STREET], "pan-sag", ["ampul"])),
    ("You go back to every door with a leather bag and the book.", P("money_bag", "Close-up of a worn leather money bag on a shoulder strap and a hard-backed order book held under an arm, evening lamplight.", [R_HERO], atmosfer=["ampul"])),
    ("A pint costs eight pence ha'penny. In today's money, that's about a pound.", K("ucret", {"tutar": "8½d", "donem": "a pint", "bugun": "≈ £1 today", "aciklama": "Pint of milk, 1962"})),
    ("Some doors open with the money already counted out on a saucer.", P("saucer", "Close-up of a china saucer on a hall table with pre-1971 British coins counted out in neat little stacks, warm hallway light.", [], "zoom-in", ["ampul"])),
    ("Some doors don't open at all.", P("closed_door", "A closed front door of a terraced house at night, dark windows, a curtain twitching slightly.", [R_STREET], "zoom-in", ["ampul"])),
    ("Behind them, a radio goes quiet as you reach the step.", C("closed_door", 0.5, 0.45, 1.4, "zoom-in", ["ampul"])),
    ("Next Friday, the money is there. Mostly.", C("saucer", 0.5, 0.5, 1.3, "zoom-out", ["ampul"])),
    ("Don't knock twice, Reg says. They know it's Friday.", P("reg_advice", f"{REG} and {HERO} standing at a garden gate at night, Reg holding up one finger.", [R_REG, R_HERO], atmosfer=["ampul"])),
    ("Mrs Dunn at number fourteen pays from a tea tin on the mantelpiece.", P("dunn_tin", f"{DUNN} in a cosy cluttered front room taking coins from an old tea tin on a mantelpiece, a coal fire glowing.", [R_DUNN], "zoom-in", ["ampul"])),
    ("She counts every coin twice.", P("dunn_coins", "Close-up of old wrinkled hands counting British pre-decimal coins into a younger gloved palm, firelight.", [R_DUNN, R_HERO], atmosfer=["ampul"])),
    ("She is eighty-one. She has lived on this street since before the first war.", C("dunn_tin", 0.45, 0.4, 1.5, "zoom-in", ["ampul"])),
    ("Her husband drove this round before Reg did.", P("dunn_photo", "Close-up of a framed old photograph on a mantelpiece: a young man standing proudly beside a horse-drawn milk cart. Sepia.", [], "zoom-in", ["ampul"])),
    ("You've got his walk, she tells Reg.", C("dunn_tin", 0.6, 0.45, 1.3, "sabit", ["ampul"])),
    ("Reg pretends not to hear.", C("reg_advice", 0.4, 0.4, 1.6, "zoom-in", ["ampul"])),
    ("Your own pay comes in a small brown envelope.", P("pay_envelope", "Close-up of a small brown wage packet with a cellophane window held in a gloved hand. No legible text.", [R_HERO], "zoom-in")),
    ("That autumn, the average working man in Britain earns about fifteen pounds seventeen a week.", K("ucret", {"tutar": "£15 17s", "donem": "a week", "bugun": "≈ £440 today", "aciklama": "Average pay, male manual worker, Oct 1962"})),
    ("You hand the envelope to your mother, unopened.", P("mum_envelope", f"{HERO} handing a small brown envelope to {MUM} at a kitchen table in the evening.", [R_HERO], atmosfer=["ampul"])),
    ("She gives you back ten shillings and a look.", C("mum_envelope", 0.4, 0.45, 1.5, "zoom-in", ["ampul"])),
]
S[7] = [
    ("In October, the radio is full of Cuba.", P("radio_cuba", f"A 1962 kitchen at night, a family gathered close around a wooden radio on the table, tense postures. {MUM} with her hand at her mouth.", [R_HERO], "zoom-in", ["ampul"])),
    ("Russian missiles. American ships. Talk of war.", C("radio_cuba", 0.5, 0.45, 1.6, "zoom-in", ["ampul"])),
    ("Your mother won't turn the radio off, even to sleep.", C("radio_cuba", 0.6, 0.4, 1.4, "sabit", ["ampul"])),
    ("On the round, the streets are as quiet as ever.", C("float_walk", 0.5, 0.5, 1.2, "pan-sag", ["ampul"])),
    ("But more lights are on.", P("lights_on", f"{STREET} before dawn with unusually many windows lit, the milk float passing small below them.", [R_STREET], "pan-sag", ["ampul"])),
    ("For a week, the whole street reads the paper on the doorstep.", P("doorstep_paper", f"Several neighbours standing on their doorsteps along {STREET} in the morning, each reading a newspaper, wrapped in dressing gowns. Newspapers have no legible text.", [R_STREET], "pan-sag")),
    ("Nobody says much to the milkman.", C("doorstep_paper", 0.5, 0.5, 1.4, "pan-sol")),
    ("The notes change.", C("note_neck", 0.5, 0.45, 1.5, "zoom-in", ["ampul"])),
    ("One of them just says: extra pint. Just in case.", P("note_extra", f"Close-up of {HERO}'s gloved hands holding a short handwritten note in the early morning, the handwriting not legible.", [R_HERO], "zoom-in")),
    ("Reg reads it over your shoulder.", P("reg_shoulder", f"{REG} looking over the shoulder of {HERO} at a small note, both silent, a doorstep in front of them.", [R_REG, R_HERO])),
    ("He leaves the extra pint without a word.", C("set_three", 0.5, 0.5, 1.2, "zoom-out")),
    ("Then, one morning, the notes go back to normal.", P("calm_morning", f"{STREET} on a calm bright autumn morning, children with satchels walking to school, milk bottles on the steps.", [R_STREET], "pan-sag")),
    ("Two pints. No eggs. Rent man Friday.", C("doorsteps_row", 0.45, 0.6, 1.5, "pan-sag", ["ampul"])),
    ("Nobody mentions it again.", C("calm_morning", 0.5, 0.5, 1.4, "zoom-out")),
]
S[8] = [
    ("Just after Christmas, the snow comes.", P("snow_starts", f"{STREET} at night as heavy snow starts falling, street lamps glowing through the flakes, the first snow settling on the cobbles.", [R_STREET], "zoom-in", ["kar", "ampul"])),
    ("It doesn't stop for weeks.", P("snow_deep", f"{STREET} buried in deep snow, drifts against the front doors, a narrow trodden path down the middle.", [R_STREET], "pan-sag", ["kar"])),
    ("At the depot, the men pour hot water on the frozen locks.", P("hot_water_locks", "A man pouring steaming water from a kettle onto a frozen padlock on an iron depot gate, snow everywhere.", [R_DEPOT], "zoom-in", ["kar", "buhar"])),
    ("The float's wheels spin on the ice.", P("float_stuck", f"{FLOAT} stuck in snow on a street, its wheel spinning, slush spraying, {REG} leaning out of the cab.", [R_REG], "zoom-in", ["kar"], klip="The back wheel spins in the snow, spraying slush, and the float rocks but does not move. Camera static. Keep the exact illustration style.")),
    ("You push. Reg steers. You push again.", P("push_float", f"{HERO} pushing the back of {FLOAT} through snow with his shoulder, {REG} steering, both straining.", [R_HERO, R_REG], "zoom-in", ["kar", "buhar"])),
    ("On the doorsteps, the milk freezes solid.", P("frozen_step", "Close-up of milk bottles frozen to a snowy doorstep, ice crusted on the glass, icicles on the door frame above.", [R_STREET], "zoom-in", ["kar"])),
    ("The cream rises out of the bottle like a little white chimney.", P("cream_chimney", "Extreme close-up of a frozen glass milk bottle with a column of frozen cream pushed up out of the neck, the silver foil cap sitting on top of it like a tiny hat.", [], "pan-yukari", ["kar"])),
    ("The foil cap sits on top of it, like a hat.", C("cream_chimney", 0.5, 0.3, 1.6, "zoom-in", ["kar"])),
    ("Some streets you can't reach at all.", P("street_blocked", f"The float stopped at the corner of a street completely blocked by deep snow drifts, {REG} looking down the white street.", [R_REG, R_STREET], "zoom-out", ["kar"])),
    ("So you carry the crates on foot, two at a time.", P("carry_snow", f"{HERO} trudging through knee-deep snow carrying a crate of milk in each hand, head down against the wind.", [R_HERO, R_STREET], "pan-sag", ["kar", "buhar"], klip="The young milkman trudges forward through deep snow carrying two crates, snow falling. Camera static. Keep the exact illustration style.")),
    ("Your red scarf is the only colour on the street.", P("red_dot", f"Very wide shot of an all-white snow-covered {STREET}, tiny lone figure of {HERO} in the middle, his red scarf the only colour in the frame.", [R_HERO, R_STREET], "zoom-in", ["kar"])),
    ("Across London, thousands of homes go without their milk that winter.", P("london_snow", "Wide view across snow-covered London rooftops and chimneys in the grey morning, smoke rising, the city silent.", [], "pan-sag", ["kar"])),
    ("Not on Reg's round.", C("push_float", 0.45, 0.45, 1.5, "zoom-in", ["kar", "buhar"])),
    ("Twice that winter, you finish the round long after dark.", C("carry_snow", 0.5, 0.5, 1.2, "zoom-out", ["kar"])),
    ("Your fingers stop working by the third street.", P("frozen_hands", "Close-up of red-raw cold hands without gloves held to a mouth, breath warming them, snow falling.", [R_HERO], "zoom-in", ["kar", "buhar"])),
    ("Reg gives you his own gloves and says nothing about it.", P("reg_gloves", f"{REG} silently handing his thick work gloves to {HERO} in the falling snow.", [R_REG, R_HERO], "zoom-in", ["kar"])),
]
S[9] = [
    ("In February, at number fourteen, yesterday's milk is still on the step.", P("dunn_bottles", "Two frozen milk bottles standing untouched on a snowy doorstep in front of a dark green door, a fresh dusting of snow on their caps.", [R_STREET], "zoom-in", ["kar"])),
    ("Frozen. Untouched.", C("dunn_bottles", 0.5, 0.6, 1.6, "zoom-in", ["kar"])),
    ("Reg looks at it for a long time.", P("reg_stare", f"{REG} seen from behind, standing still in the snow, staring at a doorstep with two milk bottles on it.", [R_REG], "zoom-in", ["kar"])),
    ("Mrs Dunn has never missed a morning.", C("dunn_tin", 0.45, 0.45, 1.3, "zoom-out", ["ampul"])),
    ("You knock. Nothing.", P("knock", f"Close-up of {HERO}'s gloved fist knocking on a dark green front door, snow on the step.", [R_HERO], atmosfer=["kar"])),
    ("You knock again.", C("knock", 0.5, 0.5, 1.4, "zoom-in", ["kar"])),
    ("You crouch and look through the letterbox.", P("letterbox", "Point of view through the open flap of a brass letterbox into a dark narrow hallway with a staircase. Dim grey light.", [], "zoom-in", klip="The letterbox flap is pushed open from outside, revealing the dark hallway. Camera static. Keep the exact illustration style.")),
    ("She's on the hall floor, under a coat she pulled down from the hook.", P("dunn_floor", f"Inside a dark narrow hallway, {DUNN} lying on the floor covered with a heavy coat, a fallen coat hook above her, her eyes open. Muted.", [R_DUNN], "zoom-in")),
    ("She's cold. But she's talking.", C("dunn_floor", 0.5, 0.55, 1.5, "zoom-in")),
    ("Mrs Campbell is just coming home from her shift.", P("campbell_run", f"{CAMP} hurrying through the snow towards the doorstep, cape flying, {HERO} waving her over.", [R_CAMP, R_HERO, R_STREET], "pan-sag", ["kar"])),
    ("She doesn't take her coat off. She kneels on the cold floor and takes over.", P("campbell_kneel", f"{CAMP} kneeling on a hallway floor beside {DUNN}, checking her pulse calmly, {HERO} standing in the doorway with snow behind him.", [R_CAMP, R_DUNN, R_HERO], "zoom-in")),
    ("Blankets. Hot water. Somebody find a telephone.", C("campbell_kneel", 0.45, 0.5, 1.5, "zoom-in")),
    ("Reg is already running.", P("reg_run", f"{REG} running heavily through the snow down the street, cap in hand.", [R_REG, R_STREET], "pan-sag", ["kar"])),
    ("You have never seen him run before.", C("reg_run", 0.5, 0.45, 1.5, "zoom-in", ["kar"])),
    ("The ambulance takes an hour through the snow.", P("ambulance", f"A 1960s British ambulance with its lights on, creeping slowly up {STREET} through the snow at grey morning. No legible text.", [R_STREET], "zoom-in", ["kar"])),
    ("In March, Mrs Dunn comes home.", P("dunn_home", f"{DUNN} at her front door on a bright March morning, the snow melting, a small suitcase beside her.", [R_DUNN, R_STREET], "zoom-in")),
    ("The next morning, there is a note in the bottle.", C("note_neck", 0.5, 0.5, 1.4, "zoom-in")),
    ("Two pints, please. And thank the boy with the red scarf.", P("note_thanks", f"Close-up of {HERO}'s hands unrolling a note under the morning light, a doorstep and green door behind. The writing is not legible.", [R_HERO], "zoom-in")),
    ("You read it twice. Then you put it in your pocket.", C("note_thanks", 0.5, 0.5, 1.2, "zoom-out")),
]
S[10] = [
    ("That spring, a self-service grocer opens on the high street.", P("self_service", "A bright new early-1960s self-service grocery shop on a London high street, big plate glass windows, shoppers with wire baskets inside, neat shelves of tins. No legible signs.", [], "zoom-in")),
    ("Customers pick up wire baskets and serve themselves.", P("baskets", "Inside a 1960s self-service grocery: a woman in a headscarf carrying a wire basket along tidy shelves, a cashier at a till.", [], "pan-sag")),
    ("There's milk in there too.", P("shop_milk", "Close-up of a shop shelf with rows of glass milk bottles in a chilled cabinet, a hand reaching in.", [], "zoom-in")),
    ("Reg presses his nose to the window.", P("reg_window", f"{REG} peering through the big plate glass window of the self-service grocery from the pavement, hands cupped around his eyes.", [R_REG], "zoom-in")),
    ("People will always want it at the door, he says.", C("reg_window", 0.45, 0.45, 1.5, "zoom-in")),
    ("He doesn't go in. He never goes in.", C("reg_window", 0.55, 0.5, 1.3, "sabit")),
    ("For a long time, he's right.", C("reg_window", 0.5, 0.5, 1.2, "zoom-out")),
    ("Mrs Dunn says she'll never shop anywhere she can't sit down.", C("dunn_home", 0.5, 0.45, 1.4, "zoom-in")),
    ("Mrs Campbell says she's too tired to carry milk home after a night shift.", C("campbell_walk", 0.5, 0.45, 1.3, "zoom-in")),
    ("For years, nine pints in every ten still come to the door.", C("street_wide_dawn", 0.5, 0.5, 1.2, "zoom-out")),
]
S[11] = [
    ("A year after your first morning, Reg takes his first week off in eleven years.", K("zaman-cizgisi", {"bas": "March 1962", "son": "March 1963", "etiket": "One year on the round"})),
    ("Mr Pike gives you the float. And a Saturday boy.", P("pike_dennis", f"{PIKE} in the depot yard at dawn presenting {DEN} to {HERO}, who stands beside the float.", [R_PIKE, R_DEN, R_HERO, R_DEPOT], "zoom-in", ["ampul"])),
    ("His name is Dennis. He's thirteen.", P("dennis", f"Medium shot of {DEN} standing awkwardly in the depot yard, hands in pockets.", [R_DEN, R_DEPOT], "zoom-in", ["ampul"])),
    ("He'll get a few shillings for the weekend.", C("dennis", 0.5, 0.4, 1.5, "zoom-in", ["ampul"])),
    ("His cap is one size too big.", P("dennis_cap", f"Close-up of {DEN}'s face under a peaked cap that slips down over his eyebrows.", [R_DEN], "zoom-in")),
    ("You hear yourself say: you'll grow into it.", C("dennis_cap", 0.5, 0.5, 1.3, "zoom-out")),
    ("You hand him the order book.", P("book_dennis", "Close-up of a gloved hand with a red scarf end visible passing a thick hard-backed order book to a small boy's hand.", [R_HERO, R_DEN])),
    ("Then you take it straight back.", C("book_dennis", 0.4, 0.5, 1.4, "zoom-in")),
    ("You don't need the book, you tell him. You need the street.", P("hero_dennis_street", f"{HERO} driving {FLOAT} standing up, {DEN} walking beside it with a crate, along {STREET} in the dark.", [R_HERO, R_DEN, R_STREET], "pan-sag", ["ampul"], klip="The float rolls slowly forward and the boy walks beside it with the crate. Camera static. Keep the exact illustration style.")),
    ("The float moves at walking pace.", C("hero_dennis_street", 0.5, 0.55, 1.4, "pan-sag", ["ampul"])),
    ("Dennis drops a bottle on the second street.", P("broken_bottle", "Close-up of a smashed milk bottle on a wet pavement at night, milk spreading across the stones, a small boy's boots beside it.", [R_DEN], "zoom-in", ["ampul"])),
    ("He waits for you to shout.", C("dennis", 0.5, 0.45, 1.6, "zoom-in", ["ampul"])),
    ("You hand him the broom from the float instead.", P("broom", f"{HERO} handing a short broom from the float to {DEN} on a dark street, kindly.", [R_HERO, R_DEN, R_STREET], atmosfer=["ampul"])),
    ("Reg never shouted either.", C("reg_drive", 0.5, 0.5, 1.3, "zoom-out", ["ampul"])),
    ("At the corner, the bakery lights are already on.", C("bakery_out", 0.5, 0.5, 1.3, "zoom-in", ["ampul", "buhar"])),
    ("You send Dennis in to ask for a long weight.", P("dennis_bakery", f"{DEN} walking seriously into the warm-lit corner bakery, the big baker visible inside behind the counter.", [R_DEN], "zoom-in", ["ampul"])),
    ("Through the window, you watch him stand there.", P("dennis_waits", f"View through a steamy bakery window: {DEN} standing stiffly by the counter while the baker leans and waits.", [R_DEN], "sabit", ["buhar"])),
    ("Everybody gets one.", P("hero_laugh", f"{HERO} laughing in the cab of {FLOAT} outside the bakery before dawn, slapping the side of the float.", [R_HERO], "zoom-in", ["ampul"])),
]
S[12] = [
    ("By 1995, fewer than half the pints in England and Wales came to the door.", K("cubuk", {"birim": "Household milk delivered to the door, %", "ogeler": [{"ad": "1969", "deger": 90}, {"ad": "1980", "deger": 89}, {"ad": "1995", "deger": 45, "vurgu": True}]})),
    ("Today, your milk waits in a fridge you walk past without looking.", C("fridge", 0.5, 0.5, 1.0, "pan-sag")),
    ("Back then, it came with a name. A note. A knock on a Friday.", C("dunn_coins", 0.5, 0.5, 1.2, "zoom-out", ["ampul"])),
    ("It came with rules, and counted coins, and a cup of tea over the gate.", C("tea_gate", 0.5, 0.5, 1.2, "zoom-out", ["buhar"])),
    ("On Monday, at number fourteen, a note is waiting.", C("step_dawn", 0.5, 0.55, 1.3, "zoom-in", ["buhar"])),
    ("Dennis reads it out loud.", P("dennis_reads", f"{DEN} reading a small note aloud on a doorstep at dawn, {HERO} beside him holding a crate.", [R_DEN, R_HERO], "zoom-in")),
    ("Two pints, please. And one for the new boy.", P("final_note", "Extreme close-up of a short handwritten note in old-fashioned looping handwriting, held up in the dawn light. The writing is not legible.", [], "zoom-in")),
    ("You set down three.", P("final_three", f"Close-up of a boy's hand and a gloved hand with a red scarf end visible together setting down three milk bottles on a stone doorstep at dawn, beside a dark green door.", [R_HERO, R_DEN], "zoom-out", klip="The two hands set the bottles down and pull back out of frame. Camera completely still. Keep the exact illustration style.")),
]

CTA = "Would you have lasted a week on this round? Tell me in the comments. And if you want to live another forgotten job, subscribe."

REFS = [
    ("R01", "Hero character sheet", "Character sheet of a 19-year-old London milkman in 1962: slim, dark overcoat, peaked cap, signal red knitted scarf, dark trousers, gloves. Front view, side view and back view side by side on a plain light background, full body."),
    ("R02", "Reg character sheet", "Character sheet of Reg, a stocky London milkman in his fifties in 1962: grey moustache, dark jacket, peaked cap, dark trousers, worn boots, empty hands, no red anywhere. Front, side and back views side by side on a plain light background, full body."),
    ("R03", "Mrs Dunn character sheet", "Character sheet of Mrs Dunn, a tiny 81-year-old East London woman in 1962: white hair in a bun, grey cardigan over a dark dress, dark grey slippers, no red anywhere. Front, side and back views on a plain light background, full body."),
    ("R04", "Mrs Campbell character sheet", "Character sheet of Mrs Campbell, a Jamaican-born nurse in her thirties in 1962 London: navy nurse's cape with a navy lining over a white uniform, black shoes, black handbag, no red anywhere. Front, side and back views on a plain light background, full body."),
    ("R05", "Mr Pike character sheet", "Character sheet of Mr Pike, a tall thin dairy depot foreman in 1962: brown warehouse coat, pencil behind his ear, a plain brown wooden clipboard, no red anywhere. Front, side and back views on a plain light background, full body."),
    ("R06", "Dennis character sheet", "Character sheet of Dennis, a skinny 13-year-old boy in 1963 London: oversized grey jumper, short trousers, cap too big for him, NO scarf, nothing red. Front, side and back views on a plain light background, full body."),
    ("R07", "Street reference", f"Empty wide establishing view of {STREET}: identical brick terraces with stone doorsteps, dark painted front doors, chimney pots, cobbles, a cast-iron street lamp. Early morning light."),
    ("R08", "Depot reference", "Empty wide establishing view of a 1962 London dairy depot yard: brick sheds, a row of small open-sided three-wheeled electric milk floats (a tiny open cab at the front and an open flatbed of milk crates behind, NOT vans) parked and charging, stacks of wire milk crates, bare bulbs. No bicycles. No red anywhere."),
]


def uret(cikti: Path):
    sahneler, ilk_sahne = [], {}
    n = 0
    for ch in range(1, 13):
        for metin, v in S[ch]:
            n += 1
            sid = f"S{n:03}"
            s = {"id": sid, "chapter": ch, "anlatim": metin}
            if v["t"] == "P":
                if v["k"] in ilk_sahne:
                    raise SystemExit(f"tekrar eden görsel anahtarı: {v['k']}")
                ilk_sahne[v["k"]] = sid
                s["prompt"] = v["prompt"]
                if v["refs"]:
                    s["referanslar"] = v["refs"]
                if v["klip"]:
                    s["klip_prompt"] = v["klip"]
            elif v["t"] == "C":
                if v["k"] not in ilk_sahne:
                    raise SystemExit(f"tanımsız görsel: {v['k']} ({sid})")
                s["gorsel"] = ilk_sahne[v["k"]]
                s["kadraj"] = v["kadraj"]
            else:
                s["kart"] = v["kart"]
            if v.get("hareket"):
                s["hareket"] = v["hareket"]
            if v.get("atmosfer"):
                s["atmosfer"] = v["atmosfer"]
            sahneler.append(s)
    # CTA son sahneye eklenmez; ayrı sahne
    n += 1
    sahneler.append({"id": f"S{n:03}", "chapter": 12, "anlatim": CTA, "gorsel": ilk_sahne["red_dot"], "kadraj": {"x": 0.5, "y": 0.5, "zoom": 1.0}, "hareket": "zoom-out", "atmosfer": ["kar"]})

    bul = lambda metin: next(s["id"] for s in sahneler if s["anlatim"].startswith(metin))
    bolum = {
        "bolum": "01-london-milkman-1962",
        "baslik": "What If You Were a Milkman in 1960s London?",
        "damga": "1962 · LONDON",
        "chapters": [{"no": i + 1, "baslik": c} for i, c in enumerate(CHAPTERS)],
        "kahraman": {"tanim": "the young milkman", "esya": "knitted scarf", "referans": "R01"},
        "referanslar": [{"id": i, "ad": a, "prompt": p} for i, a, p in REFS],
        "sahneler": sahneler,
        "shorts": [
            {"ad": "long-weight", "etiket": "Your first day on the milk round", "ilk": bul("At number fourteen, the note says"), "son": bul("Everybody gets one, he says.")},
            {"ad": "big-freeze", "etiket": "The winter the milk froze", "ilk": bul("Just after Christmas"), "son": bul("Your red scarf is the only")},
        ],
        "kapaklar": [
            {"metin": "THE ROUND IS YOURS", "vurgu": "YOURS", "gorsel": "K01", "prompt": f"Close-up portrait of {HERO} standing at the tiller of {FLOAT} at dawn on {STREET}, order book under his arm, confident proud expression with a slight smile and raised eyebrows (this cover may show a mouth and eyebrows). The subject sits in the right half of the frame; the left half is calm, plain dark street and sky with no detail."},
            {"metin": "THE MILK FROZE SOLID", "vurgu": "FROZE", "gorsel": "K02", "prompt": f"Close-up of {HERO} with snow on his cap, eyes wide in shock (this cover may show an open mouth and raised eyebrows), holding up a frozen glass milk bottle with a column of frozen cream rising out of its neck and the foil cap balanced on top. The subject sits in the right half of the frame; the left half is plain falling snow with no detail."},
        ],
        "aciklama": {
            "giris": "March 1962, Hackney, East London. It's still dark when Reg hands you the order book — then takes it straight back. \"You don't need the book. You need the street.\" How long would you last on a London milk round?",
            "karakterler": "This time, you're the milkman. You'll learn Reg's rules, read the notes rolled into empty bottles, collect on Friday nights, fight the blue tits for the cream, and push the float through the Big Freeze of 1962–63. Along the way you'll meet Mrs Dunn at number fourteen, who counts every coin twice, and Mrs Campbell, who comes home from her night shift just as you arrive.",
            "soru": "Did anyone in your family deliver milk, or remember the milkman? Tell me in the comments.",
        },
        "etiketler": ["milkman", "milk float", "1960s london", "1962", "big freeze 1963", "hackney history", "british social history", "milk round", "what if", "old jobs uk"],
    }
    (cikti / "sahneler.json").write_text(json.dumps(bolum, ensure_ascii=False, indent=2), encoding="utf-8")

    # senaryo.md
    satir = [f"# Senaryo — {bolum['baslik']}", "",
             "- Kanca türü: (1) today vs back then",
             "- Kahraman: 19 yaşında yeni sütçü; imza eşyası annesinin ördüğü kırmızı atkı",
             "- Yan karakterler: Reg — 20 yıldır aynı turda, defteri hiç açmaz · Mrs Dunn — 81 yaşında, her parayı iki kez sayar · Mrs Campbell — Jamaikalı gece hemşiresi · Mr Pike — depo şefi, başını panodan kaldırmaz · Dennis — 13 yaşında cumartesi yardımcısı",
             "- Kaynaklar: `arastirma.md`", "", "## Chapter'lar", ""]
    satir += [f"{i+1}. {c}" for i, c in enumerate(CHAPTERS)]
    satir += ["", "## Metin", ""]
    for ch in range(1, 13):
        satir += [f"### {ch}. {CHAPTERS[ch-1]}", "", " ".join(s["anlatim"] for s in sahneler if s["chapter"] == ch), ""]
    toplam = " ".join(s["anlatim"] for s in sahneler)
    kelime = len(toplam.split())
    satir += [f"**Kelime sayısı:** {kelime} (~{kelime/150:.1f} dk @150 kelime/dk)", ""]
    satir += ["## Okunacak metin (ElevenLabs'e yapıştırılır)", "",
              "Chapter sınırlarında `[long pause]` duraklama var. ElevenLabs tek seferde hepsini kabul etmezse aşağıdaki **parçaları** sırayla seslendir ve `ses/01.mp3`, `ses/02.mp3`, `ses/03.mp3` olarak kaydet.", ""]
    bloklar = [" ".join(s["anlatim"] for s in sahneler if s["chapter"] == ch) for ch in range(1, 13)]
    tam = " [long pause] ".join(bloklar)
    satir += ["### Tam metin", "", "```", tam, "```", ""]
    parcalar = [bloklar[0:4], bloklar[4:8], bloklar[8:12]]
    for i, p in enumerate(parcalar, 1):
        m = " [long pause] ".join(p)
        satir += [f"### Parça {i:02} ({len(m)} karakter) → `ses/{i:02}.mp3`", "", "```", m, "```", ""]
    (cikti / "senaryo.md").write_text("\n".join(satir), encoding="utf-8")

    gorsel = sum(1 for s in sahneler if "prompt" in s)
    klip = sum(1 for s in sahneler if "klip_prompt" in s)
    kart = sum(1 for s in sahneler if "kart" in s)
    print(f"sahne {len(sahneler)} · benzersiz görsel {gorsel} · klip {klip} · kart {kart} · kelime {kelime} · tam metin {len(tam)} karakter")


if __name__ == "__main__":
    uret(Path(sys.argv[1]))
