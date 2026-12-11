"""Draws Sumi's ghost and writes every icon the app ships.

The mark is defined here, in code, rather than traced from somewhere else:
a dome, a scalloped hem, two tall rounded eyes and a small round mouth, all
punched out of one white silhouette so it reads on any background.

    python3 scripts/generate-icons.py
"""

from PIL import Image, ImageDraw

ROOT = __file__.rsplit('/scripts/', 1)[0]
ICONS = f'{ROOT}/assets/icons'
IMAGES = f'{ROOT}/assets/images'

BLUE = (31, 65, 187, 255)  # Palette.brandDeep
BOX = 1000                 # the mark is drawn in a 1000x1000 box
SS = 4                     # supersampling, for clean curves

# --- the ghost, in box coordinates -------------------------------------------
LEFT, RIGHT = 170, 830
TOP = 110                  # crown of the head
HEM = 760                  # where the straight body ends and the hem starts
BUMPS = 3                  # scallops along the hem

EYE_W, EYE_H, EYE_Y = 92, 140, 400
EYE_DX = 122               # eye centre, either side of the middle
MOUTH_W, MOUTH_H, MOUTH_Y = 98, 98, 580


def ghost_mask(size):
    """White silhouette with the face punched out, as an alpha mask."""
    s = size * SS
    k = s / BOX
    mask = Image.new('L', (s, s), 0)
    draw = ImageDraw.Draw(mask)

    def box(x0, y0, x1, y1):
        return [x0 * k, y0 * k, x1 * k, y1 * k]

    radius = (RIGHT - LEFT) / 2
    # head: the top half of a circle sitting on the shoulders
    draw.pieslice(box(LEFT, TOP, RIGHT, TOP + 2 * radius), 180, 360, fill=255)
    # body, from the widest point of the head down to the hem
    draw.rectangle(box(LEFT, TOP + radius, RIGHT, HEM), fill=255)
    # hem: tangent half-circles, which leaves the little peaks between them
    bump_r = (RIGHT - LEFT) / (2 * BUMPS)
    for i in range(BUMPS):
        cx = LEFT + bump_r * (2 * i + 1)
        draw.pieslice(box(cx - bump_r, HEM - bump_r, cx + bump_r, HEM + bump_r), 0, 180, fill=255)

    # face: holes, so whatever is behind the ghost shows through
    for dx in (-EYE_DX, EYE_DX):
        cx = BOX / 2 + dx
        draw.rounded_rectangle(
            box(cx - EYE_W / 2, EYE_Y - EYE_H / 2, cx + EYE_W / 2, EYE_Y + EYE_H / 2),
            radius=EYE_W / 2 * k,
            fill=0,
        )
    draw.ellipse(
        box(BOX / 2 - MOUTH_W / 2, MOUTH_Y - MOUTH_H / 2, BOX / 2 + MOUTH_W / 2, MOUTH_Y + MOUTH_H / 2),
        fill=0,
    )

    return mask.resize((size, size), Image.LANCZOS)


def ghost(size, color=(255, 255, 255)):
    layer = Image.new('RGBA', (size, size), color + (0,))
    layer.putalpha(ghost_mask(size))
    return layer


def centered(canvas, layer, dy=0):
    canvas.alpha_composite(layer, ((canvas.width - layer.width) // 2, (canvas.height - layer.height) // 2 + dy))


def ghost_svg():
    """The same geometry as a single path, so the in-app mark stays sharp.

    One path with fill-rule evenodd: the outline is the silhouette, and the
    eyes and mouth are subpaths, which become holes. Masks would be prettier
    but are not supported the same way by every SVG renderer.
    """
    r = (RIGHT - LEFT) / 2
    shoulder = TOP + r
    bump = (RIGHT - LEFT) / (2 * BUMPS)

    outline = [f'M{LEFT} {shoulder:g}', f'A{r:g} {r:g} 0 0 1 {RIGHT} {shoulder:g}', f'L{RIGHT} {HEM}']
    x = RIGHT
    for _ in range(BUMPS):
        x -= 2 * bump
        outline.append(f'A{bump:g} {bump:g} 0 0 1 {x:g} {HEM}')
    outline.append('Z')

    def stadium(cx):
        half_w, half_h = EYE_W / 2, EYE_H / 2
        rr = half_w
        left, right = cx - half_w, cx + half_w
        top, bottom = EYE_Y - half_h + rr, EYE_Y + half_h - rr
        return (
            f'M{left:g} {top:g} A{rr:g} {rr:g} 0 0 1 {right:g} {top:g} '
            f'L{right:g} {bottom:g} A{rr:g} {rr:g} 0 0 1 {left:g} {bottom:g} Z'
        )

    mr = MOUTH_W / 2
    mouth = (
        f'M{BOX / 2 - mr:g} {MOUTH_Y} A{mr:g} {mr:g} 0 1 1 {BOX / 2 + mr:g} {MOUTH_Y} '
        f'A{mr:g} {mr:g} 0 1 1 {BOX / 2 - mr:g} {MOUTH_Y} Z'
    )

    d = ' '.join(outline) + ' ' + stadium(BOX / 2 - EYE_DX) + ' ' + stadium(BOX / 2 + EYE_DX) + ' ' + mouth
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {BOX} {BOX}" '
        f'width="{BOX}" height="{BOX}">\n'
        f'  <path d="{d}" fill="#ffffff" fill-rule="evenodd"/>\n'
        '</svg>\n'
    )


# --- the files the app loads --------------------------------------------------
# the in-app mark: vector, so it stays sharp at any size
open(f'{ICONS}/ghost.svg', 'w').write(ghost_svg())

icon = Image.new('RGBA', (1024, 1024), BLUE)
centered(icon, ghost(620))
icon.save(f'{IMAGES}/icon.png')

adaptive = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
centered(adaptive, ghost(470))
adaptive.save(f'{IMAGES}/adaptive-icon.png')

# Android 12+ draws the splash image inside a circle and crops the rest, so
# this one is the mark alone, centred, at twice the resolution.
splash = Image.new('RGBA', (2048, 2048), (0, 0, 0, 0))
centered(splash, ghost(1120))
splash.save(f'{IMAGES}/splash-icon.png')

# one launcher icon per other theme colour (brandDeep in constants/theme.ts);
# Android reuses adaptive-icon.png over the colour set in app.json
THEME_COLORS = {
    'ceu': (7, 87, 131, 255),
    'petroleo': (15, 90, 107, 255),
    'roxo': (90, 46, 166, 255),
    'magenta': (125, 34, 115, 255),
    'rosa': (160, 31, 96, 255),
    'ameixa': (85, 40, 79, 255),
    'terracota': (131, 59, 27, 255),
    'cafe': (89, 64, 53, 255),
    'grafite': (48, 59, 74, 255),
}
for name, color in THEME_COLORS.items():
    themed = Image.new('RGBA', (1024, 1024), color)
    centered(themed, ghost(620))
    themed.save(f'{IMAGES}/icon-{name}.png')

icon.resize((96, 96), Image.LANCZOS).save(f'{IMAGES}/favicon.png')

print('wrote assets/icons/ghost.png and the four app icons')
