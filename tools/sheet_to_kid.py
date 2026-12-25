#!/usr/bin/env python3
"""Turn a front / side / back T-pose sheet into a rigged, textured kid for Gaspol.

Usage: python3 tools/sheet_to_kid.py <sheet.png> <name> <out.js>
Needs numpy, scipy, pillow, scikit-image. The sheet: plain background, front view on the left,
side view facing left in the middle, back view on the right, all at one scale.
A <sheet>.json beside the picture may name the body's rows and a ponytail, for a kid whose proportions
differ from the first one's. rows: head top, brow, chin, neck, shoulder, armpit, shirt hem, hip,
crotch, knee, sock top, soles.
"""
import base64, io, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as N
from skimage import measure

src, name, out = sys.argv[1:4]
img = np.asarray(Image.open(src).convert('RGB'))
lab, _ = N.label(np.abs(img.astype(int) - img[5, 5]).max(2) < 22)
mask = N.binary_opening(lab != lab[5, 5], iterations=2)
lab, _ = N.label(mask)
big = sorted((s for i, s in enumerate(N.find_objects(lab)) if (lab[s] == i + 1).sum() > 20000), key=lambda s: s[1].start)
assert len(big) == 3, f'expected 3 figures, found {len(big)}'
F, S, B = big
opt = src.rsplit('.', 1)[0] + '.json'; opt = json.load(open(opt)) if os.path.exists(opt) else {}
top, bot = F[0].start, F[0].stop
cF, cB = (F[1].start + F[1].stop) / 2, (B[1].start + B[1].stop) / 2
FR = [0, .118, .232, .25, .285, .335, .52, .545, .60, .705, .75, 1]                      # the first sheet's rows, as shares
tail = np.zeros_like(mask); yy0, xx0 = np.mgrid[:img.shape[0], :img.shape[1]]
if 'tail_edge' in opt:                                                                  # lift the ponytail off the side view
    e = np.array(opt['tail_edge'], float); inS = np.zeros_like(mask); inS[S] = True
    tail = mask & inS & (yy0 < e[-1, 0]) & (xx0 >= np.interp(np.arange(img.shape[0]), e[:, 0], e[:, 1])[:, None]); mask = mask & ~tail
    lb, _ = N.label(tail); tail = lb == np.argmax(np.bincount(lb.ravel())[1:]) + 1
if 'hair_top' in opt:                                                                   # and off the front view: keep what both halves share
    top = opt['hair_top']; n = int(opt['rows'][3]) + 1; c2 = int(round(2 * cF)); xs_ = np.arange(F[1].start, F[1].stop); other = c2 - 1 - xs_
    mask[:n, xs_] &= mask[:n][:, other]; mask[:top, F[1]] = False; mask[:top, S[1]] = False
H = bot - top; K = H / 877.0                       # K: this sheet's size against the first one
KH = opt.get('head_scale', K); NKH = opt.get('neck_half', 34 * K)
AT = opt.get('rows') or [top + f * H for f in FR]
Y = lambda f: float(np.interp(f, FR, AT))          # a row, named by its share on the first sheet
CHIN, NECK, CROTCH, HIP, KNEE, SHOULDER = Y(.232), Y(.25), Y(.60), Y(.545), Y(.705), Y(.285)
def runs(row, a, b):
    e = np.flatnonzero(np.diff(np.r_[0, mask[int(row), a:b].astype(int), 0])) + a
    r = [(p, q) for p, q in zip(e[::2], e[1::2])]; return [t for t in r if t[1] - t[0] > 5] or r
ff = lambda y: runs(y, F[1].start, F[1].stop)
def side(y):
    r = runs(y, S[1].start, S[1].stop); return (r[0][0], r[-1][1]) if r else (0, 0)
legrows = np.arange(int(Y(.73)), int(Y(.88))); cS = np.mean([sum(side(y)) / 2 for y in legrows])

rows = np.arange(top, bot - 1)
sm = lambda v, s: N.gaussian_filter1d(np.asarray(v, float), s * K, mode='nearest')
sd = np.array([side(y) for y in rows], float); zf, zb = cS - sd[:, 0], cS - sd[:, 1]   # front is +z
# Row by row outlines: trunk (arms cut off), then two legs
armx = (Y(.335), 8)
tl, tr = np.zeros(len(rows)), np.zeros(len(rows)); LL = np.zeros((len(rows), 4))
pit = ff(armx[0]); pit = (min(p for p, _ in pit), max(q for _, q in pit))
for i, y in enumerate(rows):
    r = ff(y); a, b = r[0][0], r[-1][1]
    if NECK - 6 * K < y < armx[0]:
        t = np.clip((y - NECK) / (SHOULDER - NECK), 0, 1) ** .55; nk = NKH
        a, b = cF - nk - (cF - pit[0] - nk) * t, cF + nk + (pit[1] - cF - nk) * t
    elif y <= NECK - 6 * K: a, b = cF - NKH, cF + NKH
    tl[i], tr[i] = a, b
    if len(r) > 1 and y > Y(.55): LL[i] = (*r[0], *r[-1])
    else: LL[i] = (a, cF - 1, cF + 1, b)
zf0, zb0 = zf.copy(), zb.copy()
nk = rows < Y(.262); zf0[nk], zb0[nk] = np.median(zf[int(Y(.243) - top):int(Y(.25) - top) + 1]) - 6 * K, zb[int(Y(.262) - top)] + 4 * K  # neck, not chin
tl, tr, zf0, zb0 = sm(tl, 2.5), sm(tr, 2.5), sm(zf0, 2.5), sm(zb0, 2.5)
for j in range(4): LL[:, j] = sm(LL[:, j], 1.5)

def mc(f, xs, ys, zs):
    v, t, _, _ = measure.marching_cubes(f, 0); st = np.array([xs[1] - xs[0], ys[1] - ys[0], zs[1] - zs[0]])
    v = v * st + [xs[0], ys[0], zs[0]]; return v, t
def soften(v, t, n=8):                               # even out the grid's steps without shrinking (Taubin)
    e = np.r_[t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]; e = np.r_[e, e[:, ::-1]]; c = np.bincount(e[:, 0], minlength=len(v))[:, None]
    for i in range(n * 2):
        m = np.stack([np.bincount(e[:, 0], v[e[:, 1], k], len(v)) for k in range(3)], 1) / np.maximum(c, 1); v = v + (m - v) * (.55 if i % 2 == 0 else -.57)
    return v
def ell(X, Z, a, b, zf_, zb_, p=2.3):
    cx, w, cz, d = (a + b) / 2, np.maximum((b - a) / 2, 1), (zf_ + zb_) / 2, np.maximum((zf_ - zb_) / 2, 1)
    n = (np.abs((X - cx) / w) ** p + np.abs((Z - cz) / d) ** p) ** (1 / p); return (1 - n) * np.minimum(w, d)

# ---- Body, arms and legs
st = 7.0 * K; xs = np.arange(F[1].start - 12, F[1].stop + 12, st); ys = np.arange(NECK - 26 * K, bot + 12, st); zs = np.arange(zb.min() - 14, zf.max() + 14, st)
X, YY, Z = np.meshgrid(xs, ys, zs, indexing='ij'); at = lambda v: np.interp(ys, rows, v)[None, :, None]
cap = np.where(YY > bot - 1, (bot - 1 - YY), 1e3)
trunk = np.minimum(ell(X, Z, at(tl), at(tr), at(zf0), at(zb0)), CROTCH + 14 * K - YY)
legs = np.maximum(ell(X, Z, at(LL[:, 0]), at(LL[:, 1]), at(zf0), at(zb0)), ell(X, Z, at(LL[:, 2]), at(LL[:, 3]), at(zf0), at(zb0)))
legs = np.minimum(np.minimum(legs, YY - HIP), cap)
arm = np.full(X.shape, -1e3); cols = np.arange(F[1].start, F[1].stop); a0, a1 = np.zeros(len(cols)), np.zeros(len(cols))
for i, x in enumerate(cols):
    y = np.flatnonzero(mask[int(Y(.235)):int(Y(.345)), x]) + int(Y(.235)); a0[i], a1[i] = (y[0], y[-1] + 1) if len(y) else (np.nan, np.nan)
inner = np.abs(cols - cF) < (cF - pit[0]) + 6 * K                       # inside the trunk: carry the sleeve in
for v in (a0, a1): v[inner] = np.nan
ok = ~np.isnan(a0); a0, a1 = np.interp(cols, cols[ok], a0[ok]), np.interp(cols, cols[ok], a1[ok]); a0, a1 = sm(a0, 2), sm(a1, 2)
A0, A1 = np.interp(xs, cols, a0)[:, None, None], np.interp(xs, cols, a1)[:, None, None]; hh = (A1 - A0) / 2
zsh = float(np.interp(Y(.295), rows, (zf + zb) / 2)); reach = np.abs(X - cF); half = F[1].stop - cF
depth = np.where(reach > half * .8, np.maximum(hh * 1.25, 13 * K), hh * .92)
n = np.sqrt(((YY - (A0 + A1) / 2) / np.maximum(hh, 4)) ** 2 + ((Z - zsh) / np.maximum(depth, 4)) ** 2); arm = np.minimum((1 - n) * hh, half - 1 - reach)
f = np.maximum(np.maximum(trunk, legs), arm); f = N.gaussian_filter(np.clip(f, -15 * K, 15 * K), .6)
bv, bt = mc(f, xs, ys, zs); bv = soften(bv, bt)

# ---- Head: both outlines, puffed up, so the hair keeps its points from every side
sh = 5.4 * KH; hx = np.arange(cF - 115 * KH, cF + 115 * KH, sh); hy = np.arange(top - 10, CHIN + 14 * KH, sh); hz = np.arange(zb[:int(Y(.23) - top)].min() - 12, zf[:int(Y(.23) - top)].max() + 12, sh)
fm = mask.copy(); fm[int(CHIN) + 2:, :] = False                        # stop at the chin
X, YY, Z = np.meshgrid(hx, hy, hz, indexing='ij')
def puff(m, R):
    d = N.distance_transform_edt(m) - N.distance_transform_edt(~m); k = np.clip(d / (R * KH), 0, 1); return d, np.sqrt(1 - (1 - k) ** 2)
dF, pF = puff(fm, 54); sm2 = fm.copy()
yy, xx = np.mgrid[:img.shape[0], :img.shape[1]]
dS, pS = puff(sm2, 46)
def samp(a, y, x): return N.map_coordinates(a, [y, x], order=1, mode='nearest')
hr = rows < CHIN; hrows = rows[hr]
wl = np.array([ff(y)[0][0] for y in hrows], float); wr = np.array([ff(y)[-1][1] for y in hrows], float)
G = lambda v: np.interp(hy, hrows, N.gaussian_filter1d(v, 7 * KH, mode='nearest'))[None, :, None]
w_ = int(26 * KH) | 1; hairy = hrows < Y(.17); wide = lambda v, fn: np.where(hairy, fn(v, w_), v)       # hair: room for the tufts
zfh, zbh = G(wide(zf[hr], N.maximum_filter1d)), G(wide(zb[hr], N.minimum_filter1d)); xl, xr = G(wide(wl, N.minimum_filter1d)), G(wide(wr, N.maximum_filter1d)); czh, dzh, cxh, dxh = (zfh + zbh) / 2, (zfh - zbh) / 2, (xl + xr) / 2, (xr - xl) / 2
d1, p1 = samp(dF, YY, X), samp(pF, YY, X); d2, p2 = samp(dS, YY, cS - Z), samp(pS, YY, cS - Z)
g1 = np.where(d1 > 0, p1 * dzh * 1.12 - np.abs(Z - czh), d1 - np.maximum(np.abs(Z - czh) - 4, 0))
g2 = np.where(d2 > 0, p2 * dxh * 1.12 - np.abs(X - cxh), d2 - np.maximum(np.abs(X - cxh) - 4, 0))
g = np.minimum(np.minimum(g1, g2), np.minimum(d1, d2) + 1.0); g = np.minimum(g, 1e3)
g = N.gaussian_filter(np.clip(g, -14 * KH, 14 * KH), .5); hv, ht = mc(g, hx, hy, hz); hv = soften(hv, ht, 3)
lb = measure.label(g > 0); assert lb.max() >= 1

# ---- Ponytail: the side view's shape, as wide as the back view shows, on a bone of its own
if tail.any():
    ty, tx = np.nonzero(tail); q = 4.6; gx = np.arange(cF - 60, cF + 60, q); gy = np.arange(ty.min() - 10, ty.max() + 12, q); gz = np.arange(cS - tx.max() - 10, cS - tx.min() + 12, q)
    X, YY, Z = np.meshgrid(gx, gy, gz, indexing='ij'); dT = N.distance_transform_edt(tail) - N.distance_transform_edt(~tail); kk = np.clip(dT / 26, 0, 1); pT = np.sqrt(1 - (1 - kk) ** 2)
    th = np.array(opt['tail_half'], float); hw_ = np.interp(gy, th[:, 0], th[:, 1])[None, :, None]; d = samp(dT, YY, cS - Z)
    g = np.where(d > 0, samp(pT, YY, cS - Z) * hw_ - np.abs(X - cF), d - np.maximum(np.abs(X - cF) - 3, 0)); g = N.gaussian_filter(np.clip(np.minimum(g, d + 1), -14, 14), .5)
    tv, tt = mc(g, gx, gy, gz); tv = soften(tv, tt, 4)
else: tv, tt = np.zeros((0, 3)), np.zeros((0, 3), int)

# The side view's own eye, brow and mouth would show up as a second face on the cheek: paint them over with skin
paint = img.astype(float); y0, y1 = int(Y(.118)), int(Y(.24)); fx = S[1].start
patch = img[int(Y(.185)):int(Y(.21)), int(cS - 32 * KH):int(cS - 8 * KH)].reshape(-1, 3); skin = np.median(patch, 0)
box = np.zeros(mask.shape); box[y0:y1, fx - 8:int(cS - 24 * KH)] = 1; box = N.gaussian_filter(box, 3 * KH)[..., None]
if 'face_boxes' in opt:
    box = np.zeros(mask.shape)
    for a, b, c, d in opt['face_boxes']: box[a:b, c:d] = 1
    box = N.gaussian_filter(box, 1.6)[..., None]
paint = paint * (1 - box) + skin * box

if 'mirror_from' in opt:                              # the ponytail peeks out beside the front view's cheek: use the clean half
    ya, yb = int(Y(.14)), int(NECK) + 1; xs_ = np.arange(int(cF + opt['mirror_from']), F[1].stop); paint[ya:yb, xs_] = paint[ya:yb][:, int(round(2 * cF)) - 1 - xs_]
paint_mask = mask | tail

# ---- Colours: the three views side by side, ink line trimmed and paint carried outward
pad = 6 + (max(0, top - np.nonzero(tail)[0].min()) if tail.any() else 0); low = 6; tiles = []; inset = max(5 * K, 5.5)
# the last tile keeps the drawn profile, eye and all
boxes = [(F, cF, paint), (B, cB, paint), (S, cS, paint), (S, cS, img)]; half_w = int(np.ceil(max(F[1].stop - cF, cF - F[1].start))) + 6
for s, c, art in boxes:
    x0 = int(round(c)) - half_w; ix = np.clip(np.arange(x0, x0 + 2 * half_w), 0, img.shape[1] - 1); sub = art[top - pad:bot + low][:, ix]; own = np.zeros_like(mask); own[s] = paint_mask[s]; m = own[top - pad:bot + low][:, ix]
    keep = N.distance_transform_edt(m) > inset; ind = N.distance_transform_edt(~keep, return_distances=False, return_indices=True); tiles.append(sub[ind[0], ind[1]])
atlas = np.concatenate(tiles, 1); h0, w0 = atlas.shape[:2]; tex = Image.fromarray(atlas.astype(np.uint8)).resize((min(4096, w0), 1024), Image.LANCZOS); bio = io.BytesIO(); tex.save(bio, 'JPEG', quality=88)
def uv(v): # front, back, side
    y = (v[:, 1] - top + pad) / h0
    return np.stack([(v[:, 0] - round(cF) + half_w) / w0, (cB - round(cB) - (v[:, 0] - cF) + 3 * half_w) / w0, (cS - round(cS) - v[:, 2] + 5 * half_w) / w0, y], 1)
def normals(v, t):
    fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); n = np.zeros_like(v)
    for i in range(3): np.add.at(n, t[:, i], fn)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
def even(n, t, k):                                    # average normals over neighbours
    for _ in range(k):
        m = n.copy()
        for a, b in ((0, 1), (1, 2), (2, 0)):
            for i in range(3): m[:, i] += np.bincount(t[:, a], n[t[:, b], i], len(n)) + np.bincount(t[:, b], n[t[:, a], i], len(n))
        n = m / np.maximum(np.linalg.norm(m, axis=1, keepdims=True), 1e-9)
    return n
ss = lambda a, b, x: (lambda k: k * k * (3 - 2 * k))(np.clip((x - a) / (b - a), 0, 1))

# ---- Bones: 0 body, 1 head, 2 armL, 3 foreL, 4 armR, 5 foreR, 6 legL, 7 shinL, 8 legR, 9 shinR, 10 ponytail
flip = lambda v: np.stack([v[:, 0] - cF, bot - v[:, 1], v[:, 2]], 1)     # image space to y up
def orient(v, t):                                                       # faces must look outward
    a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; vol = np.einsum('ij,ij->i', a, np.cross(b, c)).sum(); return t if vol > 0 else t[:, ::-1]
P, Hd = flip(bv), flip(hv) - [0, 5 * K, 0]; bt, ht = orient(P, bt), orient(Hd, ht)
ax = cF - pit[0]; sx, sy = ax * .92, bot - (np.interp(cF + ax + 20 * K, cols, a0) + np.interp(cF + ax + 20 * K, cols, a1)) / 2
ex = sx + (half - sx) * .47; hip, knee = bot - HIP, bot - KNEE
ARM = opt.get('arm_out', 3 * K); r = np.abs(P[:, 0]); y = P[:, 1]; hi = ss(bot - Y(.36), bot - Y(.33), y)
wa = ss(sx - 14 * K, sx + 26 * K, r) * hi; wf = ss(ex - 16 * K, ex + 16 * K, r) * hi
wl_ = 1 - ss(hip - 48 * K, hip + 14 * K, y); ws = 1 - ss(knee - 18 * K, knee + 18 * K, y); L = ss(-12 * K, 12 * K, P[:, 0]); wl_ *= (1 - hi); ws *= (1 - hi)
W = np.zeros((len(P), 11)); left = P[:, 0] > 0
for sgn, a in ((left, 2), (~left, 4)): W[sgn, a] = (wa * (1 - wf))[sgn]; W[sgn, a + 1] = (wa * wf)[sgn]
W[:, 6] = wl_ * L * (1 - ws); W[:, 7] = wl_ * L * ws; W[:, 8] = wl_ * (1 - L) * (1 - ws); W[:, 9] = wl_ * (1 - L) * ws; W[:, 0] = np.clip(1 - W[:, 1:].sum(1), 0, 1)
rest = even(normals(P, bt), bt, 6)
# the sheet stands in a T: let the arms hang, which is where the game's poses start
Q = P.copy()
for sgn, s in ((left, 1), (~left, -1)):
    p = P[sgn] - [s * sx, sy, 0]; hang = np.stack([s * p[:, 1], -s * p[:, 0], p[:, 2]], 1) + [s * (sx + ARM), sy, 0]; w = wa[sgn][:, None]; Q[sgn] = P[sgn] * (1 - w) + hang * w
hw = np.zeros((len(Hd), 11)); hw[:, 1] = 1; hn = even(normals(Hd, ht), ht, 2); hview = even(hn, ht, 5)
Tl = flip(tv) - [0, 5 * KH, 0]; tj = opt.get('tail_joint', [0, 0]); tw = np.zeros((len(Tl), 11)); tn = np.zeros((0, 3))
if len(Tl): tt = orient(Tl, tt); tn = even(normals(Tl, tt), tt, 2); far = np.hypot(cS - tv[:, 2] - tj[0], tv[:, 1] - tj[1]); tw[:, 10] = ss(4, 34, far); tw[:, 1] = 1 - tw[:, 10]
pos = np.r_[Q, Hd, Tl]; nor = np.r_[even(normals(Q, bt), bt, 4), hn, tn]; tri = np.r_[bt, ht + len(Q), tt + len(Q) + len(Hd)]; UV = np.r_[uv(bv), uv(hv), uv(tv)]; W = np.r_[W, hw, tw]
rn = np.r_[rest, hview, tn]; view = np.zeros((len(pos), 4)); view[:, 0] = ss(-.12, .12, rn[:, 2])       # front against back
sidew = ss(.5, .82, np.abs(rn[:, 0])); body = np.arange(len(pos)) < len(Q); yb = pos[:, 1]; rowsb = np.r_[bv[:, 1], np.full(len(pos) - len(Q), 1e4)]; sidew *= ss(Y(.36), Y(.40), rowsb); view[:, 1] = sidew   # the side view's hand covers the shirt above this
nT = len(Q) + len(Hd); view[nT:, 0] = 0; view[nT:, 1] = 1 - ss(.45, .75, -rn[nT:, 2]); view[len(Q):nT, 2] = ss(-6 * KH, 14 * KH, hv[:, 2])       # face: swaps to the drawn profile when seen from the side
idx = np.argsort(-W, 1)[:, :4]; ww = np.take_along_axis(W, idx, 1); ww /= ww.sum(1, keepdims=True)
U = opt.get('height', 1.75) / H                                                            # game units a pixel
b64 = lambda a, t: base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode()
data = dict(head=opt.get('head', 1.12), n=len(pos), scale=2.2, pos=b64(np.round(pos * U / 2.2 * 32767), '<i2'), nor=b64(np.round(nor * 127), 'i1'), uv=b64(np.clip(np.round(UV * 65535), 0, 65535), '<u2'), view=b64(np.round(view * 255), 'u1'),
    bone=b64(idx, 'u1'), wt=b64(np.round(ww * 255), 'u1'), tri=b64(tri, '<u2' if len(pos) < 65536 else '<u4'),
    joints={k: [round(float(c) * U, 4) for c in v] for k, v in dict(body=(0, hip, 0), head=(0, bot - NECK, float(np.interp(NECK, rows, (zf0 + zb0) / 2))), arm=(sx + ARM, sy, zsh), fore=(0, -(ex - sx), 0), leg=((LL[int(HIP - top) + 60, 3] - cF) / 2, hip, 0), shin=(0, knee - hip, 0), **(dict(tail=(0, NECK - tj[1] - 5 * KH, cS - tj[0] - float(np.interp(NECK, rows, (zf0 + zb0) / 2)))) if len(Tl) else {})).items()},
    tex='data:image/jpeg;base64,' + base64.b64encode(bio.getvalue()).decode())
assert len(pos) < 65536
open(out, 'w').write('// PROTOTYPE - NOT FOR PRODUCTION\n// Made by tools/sheet_to_kid.py from the character sheet: shape, bones and colours of one kid.\n(window.KID_DATA = window.KID_DATA || {}).' + name + ' = ' + json.dumps(data) + ';\n')
print(name, 'points', len(pos), 'triangles', len(tri), 'joints', data['joints'], 'file KB', len(open(out).read()) // 1024)
