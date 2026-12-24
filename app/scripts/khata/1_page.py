"""Draws one page of a paper khata as if photographed with a phone. All names and amounts are the invented ones in src/data.ts."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as ni
rng = np.random.default_rng(11)
W, H = 1560, 1040          # the flat page, in pixels
ROW0, STEP = 262, 128      # first writing line, and the space between lines
MARGIN = 258
FONT = sys.argv[1] if len(sys.argv) > 1 else 'reenie-beanie'
SIZE = int(sys.argv[2]) if len(sys.argv) > 2 else 118

def smooth(shape, scale, amp):
    """Slowly changing noise between about -amp and amp."""
    h, w = shape[0] // scale + 3, shape[1] // scale + 3
    n = Image.fromarray(rng.normal(0, 1, (h, w)).astype(np.float32), 'F').resize((w * scale, h * scale), Image.BICUBIC)
    return np.asarray(n)[:shape[0], :shape[1]] * amp

font = ImageFont.truetype(f'ttf/{FONT}.ttf', SIZE * 2)
small = ImageFont.truetype(f'ttf/{FONT}.ttf', int(SIZE * 2 * .8))
ink = Image.new('L', (W * 2, H * 2), 0)

def glyph(ch, f, slant=0.0):
    """One letter, never quite the same twice."""
    b = f.getbbox(ch, anchor='ls'); pad = 60
    w, h = b[2] - b[0] + pad * 2, b[3] - b[1] + pad * 2
    if w <= pad * 2 or h <= pad * 2: return None, 0, 0
    g = Image.new('L', (w, h), 0); ImageDraw.Draw(g).text((pad - b[0], pad - b[1]), ch, font=f, fill=255, anchor='ls')
    a, sx, sy = np.deg2rad(rng.normal(0, 1.9)), 1 + rng.normal(0, .035), 1 + rng.normal(0, .045)
    sh = slant + rng.normal(0, .03)
    m = np.linalg.inv(np.array([[np.cos(a) * sx, -np.sin(a) + sh], [np.sin(a), np.cos(a) * sy]]))
    cx, cy = w / 2, h - pad
    g = g.transform((w, h), Image.AFFINE, (m[0, 0], m[0, 1], cx - m[0, 0] * cx - m[0, 1] * cy, m[1, 0], m[1, 1], cy - m[1, 0] * cx - m[1, 1] * cy), Image.BICUBIC)
    return g, b[0] - pad, b[1] - pad

def write(text, x, y, f=font, slant=0.0, drift=0.0, tight=1.0):
    """Writes on the 2x sheet. x and y are page pixels, y is the writing line."""
    x, y = x * 2, y * 2; x0 = x
    for ch in text:
        if ch == ' ': x += f.getlength(' ') * (.9 + rng.uniform(0, .5)); continue
        g, ox, oy = glyph(ch, f, slant)
        dy = rng.normal(0, 3.2) + (x - x0) * drift
        press = rng.uniform(.84, 1)
        if g: ink.paste(Image.composite(Image.new('L', g.size, 255), Image.new('L', g.size, 0), Image.eval(g, lambda v: int(v * press))) if False else Image.new('L', g.size, 255), (int(x + ox), int(y + oy + dy)), Image.eval(g, lambda v, p=press: int(v * p)))
        x += f.getlength(ch) * tight + rng.normal(0, 2.4)
    return x / 2

def stroke(pts, width=9.0):
    """A pen stroke through the points, a little thinner where the pen lands and lifts."""
    p = np.array(pts, float) * 2; t = np.linspace(0, len(p) - 1, 160); i = np.arange(len(p))
    from scipy.interpolate import CubicSpline
    xy = np.stack([CubicSpline(i, p[:, k])(t) for k in (0, 1)], 1); d = ImageDraw.Draw(ink)
    for k, (a, b) in enumerate(xy):
        r = width * (.62 + .38 * np.sin(np.pi * (k + 14) / (len(xy) + 24))) ; d.ellipse((a - r, b - r, a + r, b + r), fill=238)

ROWS = [('9/12', 'Maa Kripa', '22,000'), ('16/12', 'Jai Ambe', '18,500'), ('5/12', 'Verma', '14,000'), ('14/12', 'New Star (Dinesh)', '12,000'), ('13/12', 'Om Kirana', '7,200')]
write('Udhaar khata', MARGIN + 34, 118, small, .02); write('Dec', 1130, 112, small, .04); write('1', 1440, 112, small)
where = {}
for i, (d, n, a) in enumerate(ROWS):
    y = ROW0 + i * STEP - 12
    write(d, 58 + rng.uniform(-6, 10), y + rng.uniform(-3, 3), small, .02)
    write(n, MARGIN + 36 + rng.uniform(-6, 12), y + rng.uniform(-3, 3), font, .03, rng.normal(0, .004))
    x = 1130 + rng.uniform(-10, 14) + (34 if len(a) < 6 else 0)
    if a[0] == '7':
        # The top stroke is short and the leg is straight, so it could be a 7 or a 1.
        stroke([(x - 6, y - 46), (x + 10, y - 55), (x + 27, y - 63)], 5.2); stroke([(x + 27, y - 63), (x + 22, y - 32), (x + 12, y + 4)], 5.6)
        where['seven'] = (x - 14, y - 74, x + 40, y + 12); x += 46; a = a[1:]
    write(a + '/-', x, y + rng.uniform(-3, 3), font, .03, rng.normal(0, .003))

# the hand is never perfectly steady: push the ink about with slow and quick noise
k = np.asarray(ink); sh = k.shape
yy, xx = np.mgrid[0:sh[0], 0:sh[1]].astype(np.float32)
dx = smooth(sh, 260, 7) + smooth(sh, 46, 2.6) + smooth(sh, 14, .8); dy = smooth(sh, 260, 7) + smooth(sh, 46, 2.6) + smooth(sh, 14, .8)
k = ni.map_coordinates(k, [yy + dy, xx + dx], order=1).astype(np.float32) / 255
flow = np.clip(.86 + smooth(sh, 70, .10) + smooth(sh, 9, .07), .45, 1)      # ballpoint ink runs a little dry in places
k = np.asarray(Image.fromarray((np.clip(k * flow, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS)).astype(np.float32) / 255

# paper
paper = np.empty((H, W, 3), np.float32); paper[:] = (236, 226, 200)
tone = smooth((H, W), 420, 3.2) + smooth((H, W), 120, 1.5) + smooth((H, W), 6, 1.1) + rng.normal(0, 1.5, (H, W))
paper += tone[..., None]; paper[..., 2] -= np.abs(smooth((H, W), 300, 3.4))
# writing from the other side of the sheet, showing through
ghost = ni.gaussian_filter(k[:, ::-1], 2.2); ghost = np.roll(ghost, 58, 0)
paper -= ghost[..., None] * np.array([15, 13, 6]) * .75

def line(y0=None, x0=None, col=(120, 146, 186), a=.5, w=2.2):
    global paper
    if y0 is not None:
        c = y0 + smooth((1, W), 500, 1.2)[0]; m = np.clip(w / 2 + .5 - np.abs(np.arange(H)[:, None] - c[None]), 0, 1)
    else:
        c = x0 + smooth((1, H), 500, 1.2)[0]; m = np.clip(w / 2 + .5 - np.abs(np.arange(W)[None] - c[:, None]), 0, 1)
    m = m * a * np.clip(1 + smooth((H, W), 30, .16), .4, 1.3); paper = paper * (1 - m[..., None]) + np.array(col) * m[..., None]
for i in range(-1, 8): line(y0=ROW0 + i * STEP)
line(x0=MARGIN, col=(196, 84, 82), a=.66, w=3); line(x0=MARGIN + 11, col=(196, 84, 82), a=.5, w=2)

# the owner has run a highlighter over Dinesh's line
def marker(x0, x1, yc, h):
    c = yc + smooth((1, W), 240, 5)[0]; half = h / 2 + smooth((1, W), 60, 2.2)[0]
    m = np.clip(half - np.abs(np.arange(H)[:, None] - c[None]), 0, 3) / 3
    ends = np.clip((np.arange(W) - x0 - smooth((1, H), 26, 7)[0][:, None]) / 5, 0, 1) * np.clip((x1 + smooth((1, H), 26, 9)[0][:, None] - np.arange(W)) / 5, 0, 1)
    streak = np.clip(.80 + smooth((H, W), 5, .13), .45, 1) if False else np.clip(.82 + np.repeat(rng.normal(0, .09, (H // 3 + 1, 1)), 3, 0)[:H] + smooth((H, W), 90, .05), .45, 1)
    return m * ends * streak
hl = marker(MARGIN + 22, 1488, ROW0 + 3 * STEP - 44, 84)[..., None]
paper = paper * (1 - hl) + paper * np.array([1.0, .955, .46]) * hl
page = paper * (1 - k[..., None] * .93) + np.array((29, 45, 118)) * k[..., None] * .93
page = np.clip(page, 0, 255)
np.save('page.npy', page.astype(np.uint8)); Image.fromarray(page.astype(np.uint8)).save('flat.png')
import json; json.dump({k_: [float(v) for v in v_] for k_, v_ in where.items()}, open('where.json', 'w'))
print('flat page drawn', FONT)
