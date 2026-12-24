"""Puts the page on a shop counter and photographs it: perspective, a curl at the binding, uneven light, focus and grain."""
import json, numpy as np
from PIL import Image
from scipy import ndimage as ni
rng = np.random.default_rng(5)
page = np.load('page.npy'); H, W = page.shape[:2]; P = 300
def smooth(shape, sy, sx, amp):
    h, w = shape[0] // sy + 3, shape[1] // sx + 3
    n = Image.fromarray(rng.normal(0, 1, (h, w)).astype(np.float32), 'F').resize((w * sx, h * sy), Image.BICUBIC)
    return np.asarray(n)[:shape[0], :shape[1]] * amp
EH, EW = H + 2 * P, W + 2 * P
# counter: brown laminate with a grain running across
s = np.empty((EH, EW, 3), np.float32); s[:] = (112, 78, 52)
g = smooth((EH, EW), 5, 400, 9) + smooth((EH, EW), 26, 700, 9) + smooth((EH, EW), 90, 900, 6) + rng.normal(0, 2.4, (EH, EW))
s += g[..., None] * np.array([1, .86, .7])
def box(x0, y0, x1, y1, soft):
    m = np.zeros((EH // 4, EW // 4), np.float32); m[int(y0 // 4):int(y1 // 4), int(x0 // 4):int(x1 // 4)] = 1
    m = ni.gaussian_filter(m, soft / 4); return np.asarray(Image.fromarray(m, 'F').resize((EW, EH), Image.BILINEAR))
s *= (1 - .62 * box(P - 60, P - 20, P + W + 72, P + H + 78, 34))[..., None]          # shadow under the book
# red cloth cover
cov = np.empty_like(s); cov[:] = (140, 28, 30); yy, xx = np.mgrid[0:EH, 0:EW].astype(np.float32)
weave = (np.sin(xx * 1.05) + np.sin(yy * 1.05)) * 5 + smooth((EH, EW), 60, 60, 7) + rng.normal(0, 5, (EH, EW))
cov += weave[..., None] * np.array([1, .45, .45])
m = np.zeros((EH, EW), np.float32); m[P - 44:P + H + 46, P - 56:P + W + 40] = 1; m = ni.gaussian_filter(m, 1.2)[..., None]; s = s * (1 - m) + cov * m
# the sheets under this one
for k in range(6, 0, -1):
    m = np.zeros((EH, EW), np.float32); m[P + k * 2:P + H + k * 4, P:P + W + k * 4] = 1
    tint = np.array((226, 214, 186)) - (k % 2) * 26 - k * 2; m = m[..., None]; s = s * (1 - m) + tint * m
s[P:P + H, P:P + W] = page
s = np.clip(s, 0, 255)

def shoot(name, out, quad, light, focus, curl=26, shade=None, q=84, warm=(1.02, 1.0, .955)):
    """quad: where the corners of the picture fall on the scene, in page pixels (top left, top right, bottom right, bottom left)."""
    ow, oh = out[0] * 2, out[1] * 2
    src = np.array([[0, 0], [ow, 0], [ow, oh], [0, oh]], float); dst = np.array(quad, float)
    A = []; b = []
    for (x, y), (u, v) in zip(src, dst): A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; b += [u, v]
    h = np.append(np.linalg.solve(np.array(A), np.array(b)), 1).reshape(3, 3)
    Y, X = np.mgrid[0:oh, 0:ow].astype(np.float32)
    d = h[2, 0] * X + h[2, 1] * Y + h[2, 2]; U = (h[0, 0] * X + h[0, 1] * Y + h[0, 2]) / d; V = (h[1, 0] * X + h[1, 1] * Y + h[1, 2]) / d
    on = np.clip((U + 40) / 40, 0, 1)
    V2 = V + curl * np.exp(-np.clip(U, 0, None) / 210) * on                              # the page bends down into the binding
    im = np.stack([ni.map_coordinates(s[..., c], [V2 + P, U + P], order=1, mode='nearest') for c in range(3)], -1)
    # light: a lamp on one side, darker into the binding
    fall = light[0] + light[1] * (X / ow) + light[2] * (Y / oh) - .20 * np.exp(-np.clip(U, 0, None) / 120) * on
    if shade: cx, cy, r, a = shade; fall *= 1 - a * np.clip(1 - np.hypot((X / ow - cx) * ow / oh, Y / oh - cy) / r, 0, 1) ** 1.4
    im = im * fall[..., None] * np.array(warm)
    soft = np.stack([ni.gaussian_filter(im[..., c], 3.0) for c in range(3)], -1)         # not all of it is in focus
    f = np.clip(np.abs(Y / oh - focus[0]) / focus[1], 0, 1)[..., None] ** 2; im = im * (1 - f) + soft * f
    im = np.asarray(Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).resize(out, Image.LANCZOS)).astype(np.float32)
    im = 255 * np.clip(im / 255, 0, 1) ** .97; im = (im - 128) * 1.05 + 128
    grain = ni.gaussian_filter(rng.normal(0, 1, im.shape[:2]), .7) * 4.2; im += grain[..., None] + rng.normal(0, 1.1, im.shape)
    Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).save(name + '.png'); Image.open(name + '.png').save(name + '.webp', quality=q, method=6)
    # where a page rectangle lands in the picture, as percentages
    inv = np.linalg.inv(h)
    def at(u, v): v2 = v - curl * np.exp(-max(u, 0) / 210); p = inv @ np.array([u, v2, 1]); return p[0] / p[2] / ow * 100, p[1] / p[2] / oh * 100
    return at

r = json.load(open('where.json'))['seven']
def place(at, x0, y0, x1, y1):
    c = [at(*p) for p in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]; xs, ys = [p[0] for p in c], [p[1] for p in c]
    return {'left': round(min(xs), 2), 'top': round(min(ys), 2), 'width': round(max(xs) - min(xs), 2), 'height': round(max(ys) - min(ys), 2)}
spots = {}
at = shoot('khata-photo', (1083, 780), [(-128, -70), (1650, -112), (1700, 985), (-190, 958)], (1.10, -.16, -.10), (.46, .74), shade=(1.02, 1.02, .75, .30))
spots['photo'] = {'dinesh': place(at, 262, 546, 1470, 648), 'seven': place(at, *r)}
at = shoot('khata-page', (1029, 636), [(6, 58), (1560, 26), (1590, 862), (-26, 880)], (1.07, -.10, -.06), (.5, .95), curl=16, shade=(0.98, 1.05, .55, .22))
spots['page'] = {'dinesh': place(at, 262, 546, 1470, 648), 'seven': place(at, *r)}
json.dump(spots, open('spots.json', 'w'), indent=1); print(json.dumps(spots))
