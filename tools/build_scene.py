#!/usr/bin/env python3
"""Draws the pixel-art studio used on the home page.

Run from the repository root:

    python3 tools/build_scene.py

It writes files/scene/studio.svg, a 320x180 pixel scene. The clickable
hotspots are not part of the picture: they are HTML buttons placed over it in
index.html, using the same 320x180 coordinates (see the HOTSPOTS comment in
js/adventure.js). If you move an object here, move its hotspot too.
"""
import os
import random

W, H = 320, 180
layers = {}  # layer name -> list of svg rect strings


def rect(x, y, w, h, color, layer="base"):
    layers.setdefault(layer, []).append(
        f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}"/>')


def sprite(x, y, rows, palette, layer="base"):
    """Draw a pixel sprite. Each row is a string; '.' is transparent."""
    for dy, row in enumerate(rows):
        run_start, run_char = None, None
        for dx, ch in enumerate(row + "."):
            if ch != run_char:
                if run_char not in (None, "."):
                    rect(x + run_start, y + dy, dx - run_start, 1, palette[run_char], layer)
                run_start, run_char = dx, ch


# 3x5 pixel font for the little signs in the room
FONT = {
    "A": [".#.", "#.#", "###", "#.#", "#.#"], "B": ["##.", "#.#", "##.", "#.#", "##."],
    "C": [".##", "#..", "#..", "#..", ".##"], "D": ["##.", "#.#", "#.#", "#.#", "##."],
    "E": ["###", "#..", "##.", "#..", "###"], "I": ["###", ".#.", ".#.", ".#.", "###"],
    "L": ["#..", "#..", "#..", "#..", "###"], "M": ["#.#", "###", "###", "#.#", "#.#"],
    "Q": [".#.", "#.#", "#.#", "##.", ".##"], "R": ["##.", "#.#", "##.", "#.#", "#.#"],
    "S": [".##", "#..", ".#.", "..#", "##."], "T": ["###", ".#.", ".#.", ".#.", ".#."],
    "U": ["#.#", "#.#", "#.#", "#.#", "###"], "_": ["...", "...", "...", "...", "###"],
    " ": ["...", "...", "...", "...", "..."],
}


def text(x, y, s, color, layer="base"):
    for i, ch in enumerate(s):
        sprite(x + i * 4, y, [r.replace("#", "c") for r in FONT[ch]], {"c": color}, layer)


rng = random.Random(7)

# ---------- Room ----------
rect(0, 0, W, 140, "#1d1b3f")                      # back wall
for x in range(8, W, 16):
    rect(x, 3, 1, 131, "#221f48")                  # wallpaper stripes
rect(0, 0, W, 3, "#141230")                        # ceiling trim
rect(0, 134, W, 6, "#2b2350")                      # baseboard
rect(0, 134, W, 1, "#3d3370")
rect(0, 140, W, 40, "#3b2740")                     # floor
for y in (146, 153, 161, 170):
    rect(0, y, W, 1, "#2e1e33")                    # plank lines
for i, y in enumerate((140, 146, 153, 161, 170)):
    nxt = (146, 153, 161, 170, 180)[i]
    for x in range(10 + i * 13, W, 52):
        rect(x, y, 1, nxt - y, "#2e1e33")          # plank seams
# rug: rounded corners, a red border band, a woven field with diamonds,
# a game controller in the middle, and tassels on the short ends
RX, RY, RW, RH = 100, 153, 144, 22
rect(RX + 2, RY + RH, RW - 4, 1, "#00000055")            # shadow on the floor
rect(RX + 1, RY, RW - 2, RH, "#8a2040")                  # outer edge (corners cut)
rect(RX, RY + 1, RW, RH - 2, "#8a2040")
rect(RX + 2, RY + 2, RW - 4, RH - 4, "#ff3b6b")          # border band
rect(RX + 3, RY + 3, RW - 6, RH - 6, "#5c1d3f")          # field
for wy in range(RY + 3, RY + RH - 3):                    # woven texture
    for wx in range(RX + 3 + (wy % 2) * 2, RX + RW - 3, 4):
        rect(wx, wy, 1, 1, "#6a2349")
rect(RX + 5, RY + 5, RW - 10, 1, "#c99700")              # inner pinstripe
rect(RX + 5, RY + RH - 6, RW - 10, 1, "#c99700")
rect(RX + 5, RY + 5, 1, RH - 10, "#c99700")
rect(RX + RW - 6, RY + 5, 1, RH - 10, "#c99700")
diamond = ["...y...", ".yybyy.", "yybbbyy", ".yybyy.", "...y..."]
mid = RX + RW // 2
for cx in range(RX + 15, RX + RW - 10, 14):
    if abs(cx - mid) > 12:
        sprite(cx - 3, RY + RH // 2 - 2, diamond, {"y": "#ffd400", "b": "#3ec6ff"})
sprite(mid - 5, RY + RH // 2 - 2, [".yyyyyyyyy.", "yykyyyyykyy", "ykkkyyykyky", "yykyyyyykyy", "yy.......yy"],
       {"y": "#ffd400", "k": "#5c1d3f"})
for ty in range(RY + 2, RY + RH - 2, 2):                 # tassels
    rect(RX - 3, ty, 3, 1, "#f4e8c1")
    rect(RX + RW, ty, 3, 1, "#f4e8c1")

# ---------- Window: the outside world ----------
rect(120, 10, 64, 50, "#4a2c18")
rect(123, 13, 58, 44, "#0b1030")
rect(123, 40, 58, 17, "#141c46")
sprite(166, 16, [".mmm.", "mmm..", "mm...", "mmm..", ".mmm."], {"m": "#fff3b0"})
for sx, sy in [(127, 17), (135, 22), (146, 16), (158, 26), (128, 30), (172, 31), (141, 36), (176, 21)]:
    rect(sx, sy, 1, 1, "#ffffff", "twinkle")
for bx, bw, bh in [(123, 7, 9), (130, 6, 14), (136, 9, 7), (145, 6, 12), (153, 8, 16), (161, 7, 10), (168, 6, 13), (174, 7, 8)]:
    rect(bx, 57 - bh, bw, bh, "#090a1c")
    for wy in range(57 - bh + 2, 56, 3):
        if rng.random() < 0.45:
            rect(bx + 2 + rng.randrange(max(1, bw - 4)), wy, 1, 1, "#ffd400")
rect(151, 13, 2, 44, "#4a2c18"); rect(123, 33, 58, 2, "#4a2c18")
rect(118, 58, 68, 3, "#8a5a34"); rect(118, 61, 68, 1, "#4a2c18")

# ---------- Quest board (experience) ----------
rect(188, 14, 56, 46, "#6b4226")
rect(190, 22, 52, 36, "#b07a45")
for _ in range(40):
    rect(191 + rng.randrange(50), 23 + rng.randrange(34), 1, 1, "#9c6a3a")
rect(190, 16, 52, 6, "#2b2350")
text(204, 16, "QUESTS", "#ffd400")
notes = [(193, 25, 14, 12, "#f4e8c1"), (210, 24, 13, 15, "#fffbe0"), (226, 26, 13, 11, "#ffd400"),
         (194, 41, 12, 13, "#3ec6ff"), (209, 42, 15, 12, "#f4e8c1"), (227, 40, 11, 15, "#ff9fb5")]
for nx, ny, nw, nh, nc in notes:
    rect(nx, ny, nw, nh, nc)
    for ly in range(ny + 4, ny + nh - 1, 3):
        rect(nx + 2, ly, nw - 4 - rng.randrange(3), 1, "#8a7a5a")
    rect(nx + nw // 2, ny + 1, 1, 1, "#ff3b6b")     # pin
rect(197, 27, 6, 1, "#39ff14")                     # "in progress" tick on the top quest

# ---------- Diplomas (education) ----------
for fx in (254, 286):
    rect(fx, 8, 28, 22, "#c9a227")
    rect(fx + 1, 9, 26, 1, "#ffe066")
    rect(fx + 2, 10, 24, 18, "#f4e8c1")
    rect(fx + 6, 13, 16, 1, "#4a3a2a")
    for ly in (17, 20, 23):
        rect(fx + 5, ly, 18, 1, "#b8a888")
    rect(fx + 19, 23, 4, 4, "#ff3b6b")
    rect(fx + 20, 27, 1, 2, "#ff3b6b"); rect(fx + 22, 27, 1, 2, "#ff3b6b")

# ---------- Trophy shelf (awards) ----------
gold = {"y": "#ffd400", "Y": "#fff27a", "d": "#6b4226", "o": "#c99700"}
silver = {"y": "#b8c2d8", "Y": "#eef2ff", "d": "#4a2c18", "o": "#8a94aa"}
cup = ["y.yyyyy.y", "y.yYYoy.y", "yyyYYoyyy", ".yyYYoyy.", "..yyoyy..", "...yoy...",
       "....y....", "....y....", "...yyy...", "..ddddd..", "..ddddd.."]
star = ["....Y....", "...YYY...", "YYYYYYYYY", ".YYYYYYY.", "..YYYYY..", ".YY...YY.",
        "....y....", "....y....", "...yoy...", "....y....", "...yyy...", "..ddddd..",
        "..ddddd..", "..ddddd..", "..ddddd.."]
plaque = ["dddddddddd", "dyyyyyyyyd", "dy..YY..yd", "dy.YYYY.yd", "dy..YY..yd", "dy.Y..Y.yd",
          "dyyyyyyyyd", "dy.oooo.yd", "dyyyyyyyyd", "dddddddddd"]
sprite(256, 65, cup, gold)
sprite(269, 66, plaque, gold)
sprite(283, 61, star, gold)
sprite(298, 65, cup, silver)
rect(250, 76, 66, 3, "#8a5a34"); rect(250, 79, 66, 1, "#4a2c18")
rect(256, 80, 2, 4, "#4a2c18"); rect(308, 80, 2, 4, "#4a2c18")

# ---------- Bookshelf (skills) ----------
rect(62, 40, 46, 110, "#4a2c18")
rect(65, 43, 40, 104, "#24170e")
book_colors = ["#ff3b6b", "#3ec6ff", "#ffd400", "#39ff14", "#9b5de5", "#f4e8c1", "#ff8c42", "#2f6fd6"]
for shelf_y in (66, 92, 118, 144):
    rect(65, shelf_y, 40, 3, "#6b4226")
    x = 66
    while x < 102:
        bw = rng.choice((3, 3, 4, 5))
        if x + bw > 104:
            break
        bh = rng.randrange(14, 21)
        c = rng.choice(book_colors)
        rect(x, shelf_y - bh, bw, bh, c)
        rect(x, shelf_y - bh + 3, bw, 1, "#00000055")
        rect(x + bw // 2, shelf_y - bh + 6, 1, 3, "#ffffff55")
        x += bw + (1 if rng.random() < 0.2 else 0)
# gamepad lying on the third shelf
sprite(88, 112, [".kkkkkkk.", "kkrkkkgkk", "krrrkgkbk", "kkrkkkykk", "kk.....kk"],
       {"k": "#22223a", "r": "#ff3b6b", "g": "#39ff14", "b": "#3ec6ff", "y": "#ffd400"})
# plant on top
sprite(76, 22, ["..g..g..", ".ggg.gg.", "gg.ggg.g", ".gggggg.", "..gGgg..", "...gG...",
                ".pppppp.", ".pPPPPp.", ".pppppp.", "..pppp..", "..pppp..", "..pppp..",
                "..pppp..", "..pppp..", "..pppp..", "..pppp..", "..pppp..", "..pppp.."],
       {"g": "#39c46a", "G": "#1f7a3e", "p": "#b55a30", "P": "#d9824a"})

# ---------- Arcade cabinet (upcoming game) ----------
rect(10, 70, 44, 80, "#ff3b6b")                    # side panels
rect(14, 70, 36, 80, "#16162c")
rect(12, 70, 40, 12, "#000000")                    # marquee
rect(14, 72, 36, 8, "#ffd400", "flicker")
text(15, 73, "RACE_TIME", "#ff3b6b", "flicker")
rect(16, 84, 32, 24, "#000000")                    # screen bezel
rect(18, 86, 28, 20, "#1d5e2a")                    # grass
for i in range(20):
    half = 3 + i // 3
    rect(32 - half, 86 + i, half * 2, 1, "#4a4a5c")  # road widening toward the player
for i in range(0, 20, 5):
    rect(31, 87 + i, 2, 2, "#f4f4f4", "road")
sprite(29, 99, [".rr.", "rbbr", "rrrr", "k..k"],
       {"r": "#ff3b6b", "b": "#3ec6ff", "k": "#000000"})
rect(18, 86, 28, 4, "#3ec6ff")                     # sky
rect(12, 108, 40, 8, "#2a2a48"); rect(12, 108, 40, 1, "#4a4a78")
rect(22, 104, 2, 6, "#9a9ab0"); rect(21, 102, 4, 3, "#ff3b6b")
rect(31, 111, 3, 2, "#ffd400"); rect(36, 111, 3, 2, "#3ec6ff"); rect(41, 111, 3, 2, "#39ff14")
rect(26, 124, 12, 16, "#0d0d1a")
rect(29, 127, 2, 4, "#ff3b6b"); rect(33, 127, 2, 4, "#ffd400")
for y in (118, 122, 142):
    rect(10, y, 4, 2, "#ffd400"); rect(50, y, 4, 2, "#ffd400")

# ---------- Desk ----------
rect(118, 116, 30, 34, "#6b4226")                  # drawer unit
for dy in (119, 130, 141):
    rect(121, dy, 24, 8, "#7a4c2c"); rect(131, dy + 3, 4, 1, "#ffd400")
rect(214, 116, 6, 34, "#6b4226")                   # right leg
rect(148, 116, 66, 34, "#17142e")                  # shadow under the desk
rect(116, 110, 108, 4, "#8a5a34"); rect(116, 110, 108, 1, "#a8743c")
rect(116, 114, 108, 2, "#4a2c18")

# box of old builds under the desk
for fx, fc in ((170, "#3ec6ff"), (176, "#ff3b6b"), (182, "#39ff14"), (188, "#ffd400")):
    rect(fx, 128 + (fx % 3), 5, 8, fc)
    rect(fx + 1, 129 + (fx % 3), 3, 2, "#d8d8e8")
rect(166, 134, 30, 16, "#a8743c")
rect(166, 134, 30, 2, "#c9925a")
rect(162, 133, 5, 3, "#c9925a"); rect(195, 133, 5, 3, "#c9925a")
text(169, 140, "BUILDS", "#4a2c18")

# monitor (portfolio)
rect(140, 76, 52, 30, "#22223a")
rect(143, 79, 46, 24, "#0a1a14")
y = 81
for indent, length, color in [(0, 14, "#ff3b6b"), (3, 22, "#3ec6ff"), (6, 16, "#39ff14"), (6, 26, "#ffd400"),
                              (3, 8, "#3ec6ff"), (0, 18, "#ff3b6b"), (3, 12, "#39ff14")]:
    rect(145 + indent, y, length, 1, color)
    y += 3
rect(161, 99, 3, 2, "#f4f4f4", "blink")            # text cursor
rect(162, 106, 8, 4, "#22223a"); rect(156, 109, 20, 1, "#33334f")
rect(150, 111, 30, 2, "#d0d0e0")                   # keyboard
for kx in range(151, 179, 3):
    rect(kx, 111, 1, 1, "#9a9ab0")
rect(184, 111, 4, 2, "#d0d0e0")                    # mouse

# desk lamp and mug
sprite(120, 90, ["..yyyyy.", ".yyyyyyy", "yyyyyyyy", "....kk..", "....k...", "...k....",
                 "...k....", "..k.....", "..k.....", "..k.....", "..k.....", "..k.....",
                 ".kkkk...", "kkkkkk.."],
       {"y": "#ffd400", "k": "#22223a"})
sprite(131, 103, [".w..w.", "......", "rrrrr.", "rrrrrr", "rrrr.r", "rrrrr.", "rrrr.."],
       {"r": "#3ec6ff", "w": "#ffffff66"})

# telephone (contact)
sprite(196, 101, ["..kkkkkkkkkk..", ".kkk......kkk.", ".kk........kk.",
                  "...rrrrrrrr...", "..rryryryrrr..", "..rrryryryrr..", ".rrrrrrrrrrrr.",
                  "dddddddddddddd", "..............", ".............."],
       {"k": "#111111", "r": "#ff3b6b", "y": "#ffd400", "d": "#8a2040"})
rect(210, 108, 1, 1, "#111111"); rect(211, 109, 2, 1, "#111111")

# ---------- Printer (resume) ----------
rect(256, 118, 50, 32, "#6b4226")
rect(259, 122, 44, 11, "#7a4c2c"); rect(279, 126, 4, 1, "#ffd400")
rect(259, 136, 44, 11, "#7a4c2c"); rect(279, 140, 4, 1, "#ffd400")
rect(262, 104, 38, 14, "#d0d0e0")
rect(262, 104, 38, 2, "#eef0ff")
rect(264, 112, 34, 2, "#22223a")
rect(292, 108, 3, 2, "#39ff14", "blink")
rect(268, 92, 26, 13, "#ffffff")                   # page coming out
rect(271, 95, 12, 1, "#22223a")
for ly in (98, 100, 102):
    rect(271, ly, 18, 1, "#9a9ab0")

# ---------- Rahul ----------
P = {"h": "#1a1014", "s": "#d89a72", "S": "#b5764f", "e": "#1a1014", "m": "#8a3a2a",
     "c": "#ff3b6b", "C": "#c42a52", "y": "#ffd400", "p": "#2c3e7a", "P": "#1f2b5a",
     "k": "#111111", "w": "#eeeeee"}
head = [
    "....hhhhhhhh....",
    "...hhhhhhhhhh...",
    "..hhhhhhhhhhhh..",
    "..hhhhhhhhhhhh..",
    "..hhsshhhsshhh..",
    "..hssssssssssh..",
    "..hssessssessh..",
    "..hssessssessh..",
    "...ssssssssss...",
    "...ssmssssmss...",
    "....ssmmmmss....",
    ".....ssssss.....",
    "......SSSS......",
]
body = []
for i in range(18):                                 # hoodie with arms
    if i == 0:
        body.append("..cccSSSSSSccc..")
        continue
    arm = "C" if i < 15 else "s"
    torso = list("cccccccccccc")
    torso[0] = torso[-1] = "C"
    if 4 <= i <= 6:                                 # controller logo on the chest
        logo = {4: ".yyyy.", 5: "yyyyyy", 6: "y.yy.y"}[i]
        for j, ch in enumerate(logo):
            if ch != ".":
                torso[3 + j] = ch
    if i == 12:
        torso[2:10] = "CCCCCCCC"
    if i == 17:
        torso = list("CCCCCCCCCCCC")
    body.append(arm * 2 + "".join(torso) + arm * 2)
legs = ["...pppppPpppp..."] * 12 + ["...pppp..pppp..."] * 10
feet = ["..kkkkk.kkkkk...", ".kkkkkk.kkkkkk..", ".wwwwww.wwwwww.."]
rahul = head + body + legs + feet
assert all(len(r) == 16 for r in rahul), [len(r) for r in rahul]
top = 150 - len(rahul)
sprite(226, top, rahul, P, "rahul")
# eyelids that close for a moment (blink)
rect(231, top + 6, 1, 2, P["s"], "lids")
rect(236, top + 6, 1, 2, P["s"], "lids")
# shadow on the floor
rect(223, 150, 22, 2, "#00000055")

# ---------- Lighting ----------
glows = """
<radialGradient id="g-screen" cx="166" cy="100" r="62" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="#3ec6ff" stop-opacity=".22"/><stop offset="1" stop-color="#3ec6ff" stop-opacity="0"/></radialGradient>
<radialGradient id="g-lamp" cx="124" cy="104" r="40" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="#ffd400" stop-opacity=".2"/><stop offset="1" stop-color="#ffd400" stop-opacity="0"/></radialGradient>
<radialGradient id="g-arcade" cx="32" cy="96" r="40" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="#39ff14" stop-opacity=".16"/><stop offset="1" stop-color="#39ff14" stop-opacity="0"/></radialGradient>
<radialGradient id="g-vignette" cx="160" cy="95" r="200" gradientUnits="userSpaceOnUse">
  <stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
"""

style = """
@keyframes twinkle { 0%,100% { opacity: 1 } 50% { opacity: .2 } }
@keyframes blink { 0%,49% { opacity: 1 } 50%,100% { opacity: 0 } }
@keyframes flicker { 0%,92%,100% { opacity: 1 } 94% { opacity: .6 } 96% { opacity: .9 } }
@keyframes road { from { transform: translateY(0) } to { transform: translateY(5px) } }
@keyframes bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-1px) } }
@keyframes lids { 0%,94%,100% { opacity: 0 } 95%,98% { opacity: 1 } }
.twinkle rect:nth-child(odd) { animation: twinkle 3s steps(2) infinite }
.twinkle rect:nth-child(even) { animation: twinkle 4.5s steps(2) infinite 1s }
.blink { animation: blink 1s steps(1) infinite }
.flicker { animation: flicker 5s steps(1) infinite }
.road { animation: road .5s steps(5) infinite }
.bob { animation: bob 2.4s steps(2) infinite }
.lids { opacity: 0; animation: lids 4s steps(1) infinite }
@media (prefers-reduced-motion: reduce) { * { animation: none !important } .lids { opacity: 0 } }
"""

order = ["base", "twinkle", "flicker", "road", "blink"]
out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" '
       f'shape-rendering="crispEdges">',
       "<title>Pixel-art game development studio</title>",
       f"<defs>{glows}</defs>", f"<style>{style}</style>"]
for name in order:
    if name in layers:
        out.append(f'<g class="{name}">' + "".join(layers[name]) + "</g>")
out.append('<g class="bob">' + "".join(
    f'<g class="{n}">' + "".join(layers[n]) + "</g>" for n in ("rahul", "lids")) + "</g>")
out.append('<g shape-rendering="auto">'
           '<rect width="320" height="180" fill="url(#g-screen)"/>'
           '<rect width="320" height="180" fill="url(#g-lamp)"/>'
           '<rect width="320" height="180" fill="url(#g-arcade)"/>'
           '<rect width="320" height="180" fill="url(#g-vignette)"/></g>')
out.append("</svg>")

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
path = os.path.join(root, "files", "scene", "studio.svg")
os.makedirs(os.path.dirname(path), exist_ok=True)
with open(path, "w") as f:
    f.write("\n".join(out) + "\n")
print(f"wrote {os.path.relpath(path, root)} ({os.path.getsize(path)} bytes)")
