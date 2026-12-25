# Builds the kids in Blender without a window, from the sizes in ../kids3d.js (SHEETS), and writes ../models/<name>.js.
#   python blender/kids.py RAKA      (needs: node, pip install bpy==5.1.2 scikit-image)
# Clothes, limbs and shoes are shaped once, at RAKA's size, then fitted to each kid's own measures; heads and hair are made for each.
# The joints are those of kids3d.js, so every move already made still fits. Arms are modelled lifted by LIFT degrees.
import sys, os, json, base64, time, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy, bmesh
from sculpt import *
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = sys.argv[1]
K = json.loads(subprocess.check_output(['node', '-e', "const s=require('fs').readFileSync(process.argv[1],'utf8');console.log(JSON.stringify(new Function(s.slice(s.indexOf('const SHEETS'),s.indexOf('// The two keepers'))+';return SHEETS')()))", os.path.join(HERE, '..', 'kids3d.js')]))[NAME]
LIFT = 48
D = dict(chin=674, skull=836, eyeY=739, W=57, F=68, collar=658, arm=622, hem=424, shortHem=297, hip=399, knee=258, sock0=220, ankle=62, armX=71.4, foreX=77.3, elbow=112, wrist=172)
PALETTE = ['white', 'skin', 'hand', 'hair', 'shirt', 'trim', 'shorts', 'stripe', 'sock', 'sockD', 'shoe', 'sole', 'mark', 'toe', 'lace', 'hairD']
SKIN, HAND, HAIR, SHIRT, TRIM, SHORTS, STRIPE, SOCK, SOCK2, SHOE, SOLE, MARK, TOE = 'skin', 'hand', 'hair', 'shirt', 'trim', 'shorts', 'stripe', 'sock', 'sockD', 'shoe', 'sole', 'mark', 'toe'
B = dict(body=0, head=1, armL=2, foreL=3, armR=4, foreR=5, legL=6, shinL=7, legR=8, shinR=9, footL=10, footR=11, tail=12, chest=13)
X, Y, Z = (lambda P: P[..., 0]), (lambda P: P[..., 1]), (lambda P: P[..., 2])
def fold(P, a, b, w, h):  # a soft crease in cloth from a to b
    return h * np.exp(-(np.maximum(capsule(P, a, b, 0, 0), 0) / w) ** 2)

# ---- shapes ----------------------------------------------------------------------------------------------------
def skull(P):
    d = ellipsoid(P, (0, 763, -9), (61, 72, 69)); d = smin(d, ellipsoid(P, (0, 724, 15), (54.5, 46, 50)), 26); d = smin(d, ellipsoid(P, (0, 693, 27), (33, 20, 33)), 24)
    return d
CH, SK, WW = K['chin'], K['skull'], K['W']; HS = (SK - CH) / 162
def toR(P): return np.stack([X(P) * 57 / WW, 674 + (Y(P) - CH) / HS, Z(P) * 68 / K['F']], -1)  # this kid's head to the shape above
def head(P):
    R = toR(P); x = np.abs(X(R)); Q = np.stack([x, Y(R), Z(R)], -1); d = skull(R)
    d = smax(d, -ellipsoid(Q, (28, 741, 76), (17, 13, 13)), 14)  # the eyes sit in a shallow bowl
    d = smin(d, ellipsoid(Q, (36, 711, 37), (19, 16, 18)) if NAME == 'BIMA' else ellipsoid(Q, (33, 716, 41), (17, 13, 17)), 16)  # cheeks
    d = smin(d, chain(R, [(0, 735, 58), (0, 722, 65), (0, 717, 69.5)], [3.5, 4.4, 5]), 9); d = d * min(HS, WW / 57)
    ez, ey, er = K['ear']; ey = {'RAKA': 716}.get(NAME, ey); er = {'RAKA': 22}.get(NAME, er); q = er / 21; S = np.stack([np.abs(X(P)), Y(P), Z(P)], -1); ex = WW + 6
    e = ellipsoid(rot(S, (ex, ey, ez - 2), 4), (ex, ey + 1, ez - 3), (10 * q, 21 * q, 15 * q)); e = smax(e, -ellipsoid(S, (ex + 10.5 * q, ey + 2, ez + 3), (6.5 * q, 13.5 * q, 9.5 * q)), 4); e = smin(e, ellipsoid(S, (ex + 1.5 * q, ey - 4, ez + 5), (5, 7 * q, 4)), 5); d = smin(d, e, 6)
    n = K['neck'] / 24; c = K['collar']; neck = tube(P, [[c - 26, 0, -8, 34 * n, 27 * n], [c - 10, 0, -7, 26 * n, 24 * n], [c + 6, 0, -6, 23 * n, 22 * n], [CH + 16, 0, -5, 23 * n, 23 * n], [CH + 41, 0, -5, 22 * n, 24 * n]]); return smin(d, neck, 12)
LEAF = ((0, .22), (.16, .66), (.4, 1), (.62, .97), (.8, .66), (.92, .3), (1, .04))  # a broad leaf that closes to a point
WISP = ((0, .25), (.16, .74), (.38, 1), (.64, .8), (.86, .38), (1, .04))
def melt(d, L):
    for e, k in L: d = smin(d, e, k)
    return d
def hair_RAKA(P):
    f = np.arctan2(np.abs(X(P)), Z(P) + 6); line = np.interp(f, [0, .5, .8, 1.05, 1.25, 1.5, 1.75, 2.05, 2.5, 3.2], [800, 794, 776, 752, 740, 746, 742, 712, 694, 686])
    cap = smax(skull(P) - 9, (line - Y(P)) * .8, 6); cap = smin(cap, smax(ellipsoid(P, (0, 780, -20), (71, 60, 73)), (line + 10 - Y(P)) * .8, 8), 12); cap = smin(cap, ellipsoid(P, (2, 812, 14), (52, 28, 46)), 14)
    L = []; T = lambda w, t, *p, o=None, k=2, s=WISP: L.append((lock(P, p, w, t, o or (p[1][0] * 1., p[1][1] - 768., p[1][2] + 8.), s), k)); B = lambda *a, **q: T(*a, s=LEAF, **q)
    # fringe: parted on the kid's left, two broad leaves swept over the brow, a wisp at the parting
    B(31, 14, (46, 816, 18), (10, 838, 56), (-34, 812, 76), (-60, 776, 62), (-68, 748, 44)); B(26, 13, (46, 818, 28), (24, 830, 66), (-4, 802, 86), (-27, 760, 81), k=1.5); T(11, 7, (42, 814, 42), (40, 804, 68), (32, 788, 77), (22, 774, 79))
    B(23, 11, (38, 822, 20), (58, 816, 46), (68, 790, 50), (69, 757, 40)); T(19, 10, (-46, 806, 14), (-68, 788, 32), (-73, 764, 27), (-69, 744, 18)); T(17, 9, (48, 808, 8), (70, 784, 26), (72, 762, 20), (68, 744, 12))
    # crown: three waves thrown toward the kid's right and forward, tips flicking up
    B(29, 15, (42, 806, -14), (36, 850, -8), (4, 864, 4), (-28, 882, 14), k=4); B(28, 14, (40, 814, 10), (4, 848, 32), (-34, 842, 46), (-68, 860, 54), k=4); T(22, 12, (16, 818, 38), (-10, 842, 66), (-32, 838, 84), (-46, 850, 98), k=5)
    # sides: leaves sweeping back over the ears
    B(27, 14, (-22, 812, 0), (-58, 824, -2), (-82, 812, -10), (-102, 816, -24), k=3); B(28, 13, (-42, 792, -2), (-74, 792, -16), (-86, 776, -34), (-99, 764, -54)); T(19, 10, (-52, 776, 8), (-73, 768, -2), (-80, 752, -14), (-86, 738, -28))
    B(27, 14, (32, 814, -2), (60, 814, -8), (80, 802, -22), (96, 790, -42)); B(28, 13, (44, 790, 0), (72, 782, -16), (82, 766, -36), (90, 750, -56)); T(19, 10, (52, 772, 8), (72, 764, -2), (77, 750, -14), (81, 736, -28))
    # back: from the whorl, broad leaves laid over one another, the longest in the middle, then the nape
    for s in (-1, 1): T(24, 11, (s * 40, 770, -44), (s * 60, 750, -56), (s * 58, 726, -60), (s * 50, 698, -54), k=5); T(22, 11, (s * 20, 760, -70), (s * 28, 740, -80), (s * 26, 714, -70), (s * 22, 688, -48), k=5)
    T(25, 11, (0, 760, -74), (0, 738, -86), (0, 710, -74), (0, 674, -36), k=5)
    for s in (-1, 1): B(30, 13, (s * 28, 812, -36), (s * 56, 800, -64), (s * 64, 772, -80), (s * 70, 742, -90)); B(29, 14, (s * 14, 824, -36), (s * 34, 822, -74), (s * 42, 790, -98), (s * 46, 752, -110))
    B(31, 15, (0, 830, -34), (0, 834, -76), (0, 800, -108), (0, 736, -113), k=1.5)
    return melt(cap, L)
def sweep(P): return skull(toR(P)) * HS
def hair_SARI(P):
    f = np.arctan2(np.abs(X(P)), Z(P) + 6); line = np.interp(f, [0, .5, .9, 1.15, 1.35, 1.5, 1.75, 2.1, 2.6, 3.2], [622, 616, 594, 566, 556, 566, 562, 530, 514, 510])
    base = sweep(P) - 10; pull = np.arctan2(X(P), np.abs(Y(P) - 646) + 14); base += .9 * np.abs(np.cos(pull * 7)) ** 12 * ss(10, -30, Z(P))  # combed back to the tie
    cap = smax(base, (line - Y(P)) * .8, 5); L = []
    T = lambda w, t, *p, k=2, s=LEAF, o=None: L.append((lock(P, p, w, t, o or (p[1][0] * 1., p[1][1] - 585., p[1][2] + 6.), s), k))
    T(33, 11, (30, 656, 14), (2, 654, 50), (-38, 630, 62), (-62, 592, 42), (-66, 562, 26)); T(24, 10, (30, 654, 22), (18, 644, 60), (-6, 620, 74), (-32, 596, 70)); T(23, 10, (24, 654, 18), (46, 640, 48), (64, 604, 46), (64, 556, 32)); 
    for s in (-1, 1): T(14, 8, (s * 50, 624, 22), (s * 67, 596, 24), (s * 67, 566, 18), (s * 60, 536, 14), s=WISP)
    return melt(cap, L)
def tail_SARI(P):
    t = ((0, .42), (.12, .72), (.4, 1), (.66, .92), (.86, .5), (1, .05)); p = [(0, 640, -40), (1, 676, -62), (4, 672, -106), (10, 614, -128), (18, 548, -116), (26, 508, -104), (38, 482, -118)]
    d = lock(P, p, 37, 27, (0, .8, -.6), t, 18); th = np.arctan2(X(P), 30); d = d + 1.6 * np.abs(np.cos(th * 6)) ** 14 * ss(650, 600, Y(P))
    for s in (-1, 1): d = smin(d, lock(P, [(s * 8, 650, -52), (s * 22, 672, -76), (s * 32, 650, -118), (s * 30, 590, -128), (s * 24, 540, -116), (s * 26, 512, -118)], 13, 12, (s, .3, -.5), WISP, 14), 3)
    return d
def tie_SARI(P): q = P - A((0, 655, -47.)); n = A((0, .70, -.71)); h = q @ n; v = np.sqrt(np.maximum((q ** 2).sum(-1) - h * h, 0)); return np.sqrt((v - 18.5) ** 2 + (h * .75) ** 2) - 6.5
band = lambda P: 664 + .5 * Z(P)
def band_BIMA(P): b = Y(P) - band(P); return smax(np.abs(sweep(P) - 8) - 5.5, np.abs(b) - 12.5, 4)
def hair_BIMA(P):
    f = np.arctan2(np.abs(X(P)), Z(P) + 6); line = np.interp(f, [0, .6, .95, 1.15, 1.35, 1.5, 1.75, 2.1, 2.6, 3.2], [712, 700, 678, 646, 632, 646, 638, 612, 600, 597]); d = smax(sweep(P) - 6, (line - Y(P)) * .8, 4)
    d = smin(d, smax(ellipsoid(P, (0, 712, -10), (84, 62, 84)), band(P) + 6 - Y(P), 6), 6); rng = np.random.default_rng(5); N = 44; C = []
    for i in range(N):
        v = 1 - (i + .5) / N * 1.55; q = np.sqrt(1 - v * v); a = i * 2.39996; R = 25 + 7 * rng.random(); p = (q * np.sin(a) * 84, 712 + v * 60, -9 + q * np.cos(a) * 86)
        if p[1] - R * .75 < 664 + .5 * p[2] + 6: continue
        C.append((*p, R))
    C += [(-26, 718, 72, 21), (12, 732, 74, 25), (48, 722, 56, 23), (-60, 720, 44, 24), (-86, 700, 6, 24), (86, 700, 6, 24), (-88, 682, -26, 23), (88, 682, -26, 23), (-78, 664, -54, 23), (78, 664, -54, 23), (-46, 654, -84, 26), (46, 654, -84, 26), (0, 650, -96, 28), (-24, 640, -92, 20), (24, 640, -92, 20)]
    for x, y, z, R in C: d = smin(d, ellipsoid(P, (x, y, z), (R, R * .93, R)), 2.2)
    return d
def hair_LULU(P):
    f = np.arctan2(X(P), Z(P) + 2); a = np.abs(f); prof = np.interp(Y(P), [560, 574, 590, 620, 650, 680, 705, 725, 742, 753], [.80, .92, .99, 1.0, .965, .90, .80, .66, .44, .16])
    w = 100 * prof; z = Z(P) + 2; b = np.where(z > 0, np.interp(Y(P), [600, 660, 700, 753], [76, 80, 88, 94]) * np.minimum(1, prof * 1.24), 102 * prof); n = (np.abs(X(P) / np.maximum(w, 3)) ** 2.15 + np.abs(z / np.maximum(b, 3)) ** 2.15) ** (1 / 2.15); d = (n - 1) * np.minimum(w, b) * .82; d = smax(d, Y(P) - 752, 6)
    for g, k in ((np.abs(np.sin(f * 4.5 + .25)), a > 1.0), (np.abs(np.sin(f * 5.2)), a <= 1.0)): d = d + np.where(k, 3.4 * (1 - g) ** 9 * ss(745, 700, Y(P)), 0)  # combed grooves
    low = np.where(a < .92, 661 + np.where(np.abs(np.sin(f * 5.2)) < .09, 9, 0), np.where(a < 1.78, 661 - 13 * ss(.92, 1.3, a) - 71 * ss(1.58, 1.78, a), 577 - 9 * ss(1.78, 2.2, a) + 4.5 * np.abs(np.sin(f * 4.5 + .25)))); d = smax(d, (low - Y(P)) * .9, 5)
    d = smax(d, -smax(sweep(P) - 5.5, Y(P) - 690, 4), 3)
    for q in (-1, 1): d = smin(d, lock(P, [(q * 60, 694, 40), (q * 70, 656, 32), (q * 67, 616, 22), (q * 57, 572, 20)], 12, 7, (q, 0, .4), WISP), 3)  # a thin lock before each ear
    return d
ARM = (D['armX'], D['arm'], 2.4)
def armspace(P): return rot(P, ARM, -LIFT)  # points as they are with the arm hanging down (left side)
def shirt(P):
    Q = np.stack([np.abs(X(P)), Y(P), Z(P)], -1)
    d = tube(P, [[405, 0, 8, 79, 57], [424, 0, 8, 78, 56], [450, 0, 8, 73, 54], [490, 0, 7, 65, 50], [530, 0, 6, 62.5, 49], [570, 0, 4, 64, 50], [600, 0, 1, 65, 49], [625, 0, -2, 60, 44], [642, 0, -4, 46, 36], [654, 0, -5, 34, 30], [670, 0, -6, 27, 26]], sq=2.35)
    a = armspace(Q); sl = chain(a, [(66, 634, 0), (75, 612, 2), (78.5, 560, 3)], [22, 27, 31.5]); sl = smax(sl, (562 - Y(a)), 2); d = smin(d, sl, 15)
    # creases: pulled from the armpits, gathered over the hem, and across the sleeve
    d += fold(P, (62, 566, 46), (22, 548, 60), 6, 3.2) + fold(P, (-62, 560, 46), (-30, 536, 60), 6, 3.0) + fold(P, (70, 482, 40), (18, 456, 66), 7, 4.4) + fold(P, (-72, 470, 40), (-26, 446, 66), 7, 4.4) + fold(P, (-66, 508, 40), (-34, 490, 60), 6, 3.2) + fold(P, (66, 520, 38), (40, 506, 58), 6, 3)
    d += fold(P, (62, 560, -40), (10, 500, -48), 8, 4.2) + fold(P, (-66, 520, -34), (-14, 470, -50), 8, 4.2) + fold(P, (74, 470, -30), (30, 446, -50), 7, 4) + fold(a, (58, 596, 34), (92, 580, 30), 6, 3) + fold(a, (60, 602, -30), (94, 588, -26), 6, 3)
    d += fold(P, (83, 500, 6), (70, 462, 14), 6, 3) + fold(P, (-83, 520, 0), (-72, 478, 8), 6, 3)
    d = smax(d, 424 - Y(P) + 2 * np.cos(X(P) * .045), 3)
    # hollow at the hem and in the sleeves; the neck is cut to a V
    d = smax(d, -tube(P, [[400, 0, 8, 72, 50], [434, 0, 8, 70, 48], [446, 0, 8, 40, 28]], sq=2.35), 2); d = smax(d, -smax(chain(a, [(78, 610, 3), (78.5, 540, 3)], [8, 27.5]), Y(a) - 592, 6), 2)
    v = np.interp(Z(P), [-14, 6], [0, 1]); y0 = lerp(652, 622 + np.abs(X(P)) * 1.12, v); return smax(d, -np.maximum(np.maximum(np.abs(X(P)) - 31, y0 - Y(P)), 0 - 1e3), 1.5)
def collar(P):  # a flat yellow band laid round the neck hole
    r = shirt0(P); v = np.interp(Z(P), [-14, 6], [0, 1]); y0 = lerp(652, 622 + np.abs(X(P)) * 1.12, v); e = (y0 - Y(P)) * lerp(1., .667, v); return smax(np.abs(r + .3) - 2.6, np.abs(e - 3.4) - 5.0, 2.4)
def shirt0(P): return tube(P, [[405, 0, 8, 79, 57], [570, 0, 4, 64, 50], [600, 0, 1, 65, 49], [625, 0, -2, 60, 44], [642, 0, -4, 46, 36], [654, 0, -5, 34, 30], [670, 0, -6, 27, 26]], sq=2.35)
def shorts(P):
    Q = np.stack([np.abs(X(P)), Y(P), Z(P)], -1); w = tube(P, [[372, 0, 6, 72, 48], [400, 0, 6, 73, 49], [430, 0, 6, 68, 46], [448, 0, 6, 60, 40]], sq=2.3)
    l = tube(Q, [[290, 49, 5, 45, 51], [330, 46, 5, 42.5, 50], [380, 39, 5, 38, 48], [420, 34, 5, 34, 44]], sq=2.4); l = smax(l, 297 - Y(P), 3); d = smin(w, l, 16)
    d += fold(P, (6, 384, 52), (30, 350, 58), 6, 3.4) + fold(P, (-6, 384, 52), (-30, 350, 58), 6, 3.4) + fold(P, (10, 396, 52), (52, 384, 50), 5, 2.4) + fold(P, (-10, 396, 52), (-52, 384, 50), 5, 2.4) + fold(P, (0, 420, 54), (0, 372, 56), 3, 2) + fold(P, (0, 420, -46), (0, 360, -46), 4, 3) + fold(P, (30, 340, -46), (62, 372, -40), 7, 3) + fold(P, (-30, 340, -46), (-62, 372, -40), 7, 3)
    return smax(d, -tube(Q, [[280, 49, 5, 40, 46], [312, 47, 5, 37, 44], [330, 46, 5, 18, 22]], sq=2.4), 2)
def leg(P):
    d = tube(P, [[196, 50, 0, 24, 26], [220, 49.5, -1, 26, 28.5], [240, 48, 2, 25.5, 28], [258, 47, 4, 27.5, 30], [276, 46, 3, 28.5, 31], [310, 45, 1, 31, 34], [336, 44, 0, 31, 34]]); d = smin(d, ellipsoid(P, (47, 262, 24), (13, 15, 10)), 12)
    return d + fold(P, (36, 246, 32), (58, 246, 32), 5, 1.8)
def sock(P):
    d = tube(P, [[50, 56, 5, 16, 20], [62, 56, 3, 18.5, 21.5], [80, 55.5, -1, 20.5, 23], [110, 54, -5, 25, 28], [150, 52, -7, 30, 33], [180, 51, -5, 30, 32.5], [222, 50, -1, 28.5, 31]]); d += fold(P, (38, 86, 18), (66, 80, 20), 4, 2.4) + fold(P, (40, 74, 22), (70, 70, 14), 3.6, 2.2) + fold(P, (72, 92, -8), (52, 84, -24), 4, 2.4)
    th = np.arctan2(X(P) - 50, Z(P) + 2); c = tube(P, [[190, 51, -4, 34, 36.5], [206, 50.5, -3, 34.5, 37], [221, 50, -1, 33, 35.5]]) + .75 * np.cos(th * 22); c = smax(c, np.maximum(190 - Y(P), Y(P) - 221), 4); return smax(smin(d, c, 2), Y(P) - 221, 2)
def lastshape(P, g=0.):  # foot outline seen from above, as a distance; toes point a little out
    z = Z(P); w = sample([[-50, 18], [-40, 25], [-20, 27.5], [10, 28], [40, 34], [62, 36.5], [84, 33], [98, 23], [106, 12]], z)[..., 0]; cx = sample([[-50, 56], [0, 56], [50, 58], [106, 55]], z)[..., 0]; e = np.maximum(np.abs(X(P) - cx) - w - g, np.maximum(-43 - g - z, z - 102 - g)); q = np.sqrt(((X(P) - cx) / (w + g)) ** 2 + (np.maximum(np.abs(z - 29) - 43, 0) / (30 + g)) ** 2); return (q - 1) * (w + g) * .8
def upper(P):
    z = Z(P); top = sample([[-50, 60], [-40, 72], [-22, 76], [0, 73], [18, 64], [36, 52], [54, 43], [72, 38], [88, 32], [102, 22]], z)[..., 0]; d = smax(lastshape(P), Y(P) - top, 26); d = smax(d, 8 - Y(P), 3)
    d = smax(d, -tube(P, [[60, 56, -6, 19, 23], [72, 56, -8, 22, 26], [90, 56, -10, 25, 30]]), 4); d = smin(d, tube(P, [[44, 56, 6, 12, 26], [70, 56, 14, 13, 17], [82, 56, 18, 11, 6]]), 6)  # tongue
    d += fold(P, (32, 40, 40), (80, 40, 40), 3, 1.4) + fold(P, (30, 26, 66), (84, 26, 66), 2.2, 1.6); return d
def sole(P):
    d = smax(lastshape(P, 3.2), np.maximum(-Y(P) + sample([[-50, 5], [-34, 0], [60, 0], [84, 2], [104, 9]], Z(P))[..., 0], Y(P) - sample([[-50, 21], [0, 17], [60, 17], [104, 24]], Z(P))[..., 0]), 4); return d + 1.0 * np.exp(-((Y(P) - 12) / 1.6) ** 2)
def laces(P):
    d = None
    for i, z in enumerate((22, 32, 42, 52)):
        y = [66.5, 60, 54.5, 49.5][i]; w = [15, 16, 17, 17][i]
        for s in (-1, 1):
            e = chain(P, [(56 - s * w, y - 6, z - 2), (56 - s * 5, y + .5, z + 1), (56 + s * w * .9, y - 5, z + 8)], [2.3, 2.5, 2.3]); d = e if d is None else np.minimum(d, e)
    for s in (-1, 1): d = np.minimum(d, chain(P, [(56, 69, 20), (56 + s * 13, 75, 25), (56 + s * 19, 67, 32), (56 + s * 5, 67, 24)], [2.2, 2.4, 2.4, 2])); d = np.minimum(d, chain(P, [(56, 68, 21), (56 + s * 9, 62, 38), (56 + s * 17, 54, 45)], [2.1, 2.1, 2.3]))
    return d
def arm(P):  # hanging down: x across, z forward, thumb forward, palm toward the body
    X0, e, w = D['foreX'], D['arm'] - D['elbow'], D['arm'] - D['wrist']; d = tube(P, [[w - 6, X0, 2, 9.5, 13], [w + 4, X0, 2, 10, 12.5], [w + 24, X0, 2, 14, 15.5], [e - 14, X0, 2, 17, 18], [e, X0, 2, 16.5, 17.5], [e + 14, X0, 2, 17.5, 18.5], [e + 50, X0, 2, 18.5, 20], [e + 84, X0, 2, 18, 19]]); d = smin(d, ellipsoid(P, (X0, e, -11), (9, 10, 8)), 9)
    q = lambda x, t, z: (X0 + x * 1.18, w - t * 1.18, 2 + z * 1.18); r = 1.18; h = smax(ellipsoid(P, q(0, 17, 0), (9.4 * r, 18 * r, 15 * r)), -ellipsoid(P, q(-13, 22, 0), (7 * r, 13 * r, 11 * r)), 6); d = smin(d, h, 8)
    for i, (z, l, R) in enumerate(((11, 0, 4.7), (3.8, 2.6, 5), (-3.4, 1.4, 4.8), (-10.2, -2.4, 4.3))): d = smin(d, chain(P, [q(2, 24, z), q(4.6, 35 + l, z * 1.03), q(1.5, 45 + l, z), q(-6, 47 + l, z * .95)], [R * r, R * r, R * r * .95, R * r * .84], 2), 2.6)
    return smin(d, chain(P, [q(-1, 9, 10), q(-3, 19, 18), q(-5.5, 30, 18.5), q(-8, 35, 15)], [5.4 * r, 5.6 * r, 4.9 * r, 4 * r], 2), 5)

# ---- fitting to this kid's measures ---------------------------------------------------------------------------------
line_ = lambda x, a, b: np.interp(x, a, b) + np.where(x < a[0], x - a[0], 0) + np.where(x > a[-1], x - a[-1], 0)
KARM = (K['shoulder'] + K['sleeve'][0] * .2, K['arm'], K['cz'] * .3); KFX = K['shoulder'] + K['sleeve'][0] * .42; HEM, DEEP, NCK = K['hemW'] / 77, K['deep'] / 53, K['neck'] / 24
def fit_body(q):
    y = Y(q); sx = np.interp(y, [297, 424, 490, 570, 622, 648, 670], [HEM, HEM, K['waist'] / 65, K['chest'] / 67, K['shoulder'] / 66, (NCK + K['shoulder'] / 66) / 2, NCK]); sz = np.interp(y, [297, 600, 650, 670], [DEEP, DEEP, (DEEP + NCK) / 2, NCK]); belly = 5 * np.exp(-((y - 480) / 46) ** 2) * (Z(q) > 0) * np.clip(Z(q) / 50, 0, 1) if NAME == 'BIMA' else 0
    return np.stack([X(q) * sx, line_(y, [297, 399, 424, 622, 658, 674], [K['shortHem'], K['hip'], K['hem'], K['arm'], K['collar'], K['chin']]), Z(q) * sz + belly], -1)
def fit_arm(q, thick):  # q hanging down
    d = 622 - Y(q); t = np.interp(d, *thick); e = line_(d, [0, 60, 112, 172], [0, K['sleeve'][2], K['elbow'], K['wrist']]); e = np.where(d > 172, K['wrist'] + (d - 172) * K['limb'][2] / 12, e); return np.stack([KFX + (X(q) - 77.3) * t, K['arm'] - e, KARM[2] + (Z(q) - 2.4) * t], -1)
def fit_sleeve(q):
    s = np.sign(X(q)); s[s == 0] = 1; m = np.stack([np.abs(X(q)), Y(q), Z(q)], -1); a = rot(m, ARM, -LIFT); r1 = K['sleeve'][1] / 31; r0 = K['sleeve'][0] / 27; arm = rot(fit_arm(a, ([0, 60], [r0, r1])), KARM, LIFT); arm[..., 0] *= s
    w = (ss(-8, 40, 622 - Y(a) + (X(a) - 74) * .3) * ss(58, 92, np.abs(X(q))))[..., None]; return fit_body(q) * (1 - w) + arm * w
def fit_leg(q):
    y = Y(q); L = K; cR = np.interp(y, [62, 110, 220, 258, 336], [56, 54, 49.5, 47, 44]); cK = np.interp(y, [62, 160, 220, 258, 336], [L['shank'][0], lerp(L['shank'][0], L['calf'][0], .65), L['calf'][0], (L['thigh'][0] + L['calf'][0]) / 2, L['thigh'][0]]); g = np.interp(y, [62, 150, 220, 258, 336], [L['shank'][1] / 20, L['calf'][1] / 30, L['calf'][1] / 30, (L['calf'][1] / 30 + L['thigh'][1] / 28) / 2, L['thigh'][1] / 28])
    return np.stack([cK + (X(q) - cR) * g, line_(y, [0, 62, 220, 258, 297], [0, L['ankle'], L['sock0'], L['knee'], L['shortHem']]), Z(q) * g], -1)
def fit_shoe(q): a, b = K['shoeL']; return np.stack([K['shank'][0] + (X(q) - 56) * K['shoeW'] / 34, Y(q) * K['ankle'] / 62, a + (Z(q) + 42) / 146 * (b - a)], -1)
FIT = dict(shirt=fit_sleeve, collar=fit_body, shorts=fit_body, leg=fit_leg, sock=fit_leg, upper=fit_shoe, sole=fit_shoe, laces=fit_shoe, arm=lambda q: fit_arm(q, ([40, 112, 172], [K['limb'][0] / 19, K['limb'][1] / 17, K['limb'][2] / 12])))
# ---- meshes ----------------------------------------------------------------------------------------------------
parts = []
def part(name, f, lo, hi, step, tris, col, bone, cuts=(), paint=None, flap=None, mirror=False, soft=None, relax=6, ao=.4, lined=True, lift=False, uv=None, cloth=None):
    t0 = time.time(); v, t = surface(f, lo, hi, step); me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], t.tolist()); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    if relax: m = ob.modifiers.new('relax', 'SMOOTH'); m.factor = .5; m.iterations = relax
    m = ob.modifiers.new('fewer', 'DECIMATE'); m.ratio = min(1, tris / len(t)); m.use_symmetry = False
    dg = bpy.context.evaluated_depsgraph_get(); m2 = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); ob.modifiers.clear(); ob.data = m2
    if cuts:
        bm = bmesh.new(); bm.from_mesh(m2)
        for co, no in cuts: bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, dist=.05)
        bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.dissolve_degenerate(bm, dist=.9, edges=bm.edges[:]); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.normal_update(); bm.to_mesh(m2); bm.free()
    m2.shade_smooth(); n0 = len(m2.vertices); src = np.zeros(n0 * 3); m2.vertices.foreach_get('co', src); src = src.reshape(-1, 3); parts.append(dict(src=src, fn=[np.array(p.normal) for p in m2.polygons], name=name, ob=ob, col=col, bone=bone, paint=paint, flap=flap, mirror=mirror, soft=soft, ao=ao, lined=lined, lift=lift, uv=uv, cloth=cloth)); ob.select_set(False); print(name, len(m2.polygons), 'tris', round(time.time() - t0, 1), 's')

two = lambda a, b, w: [(B[a], w), (B[b], 1 - w)]
def w_shirt(p):
    s = 'L' if p[0] > 0 else 'R'; q = np.array([abs(p[0]), p[1], p[2]]); a = rot(q, ARM, -LIFT); d = ARM[1] - a[1]; out = q[0]
    wa = ss(-30, 34, d + (a[0] - 74) * .35) * ss(50, 82, out) * ss(520, 566, p[1] + max(0, out - 66) * 2.2); wc = ss(424 + 28, 424 + 128, p[1]); return [(B['arm' + s], wa), (B['chest'], (1 - wa) * wc), (B['body'], (1 - wa) * (1 - wc))]
def w_shorts(p):
    s = 'L' if p[0] > 0 else 'R'; w = (1 - ss(D['hip'] - 44, D['hip'] + 16, p[1])) * ss(-4, 12, abs(p[0])); return two('leg' + s, 'body', w)
knee = lambda p: 1 - ss(D['knee'] - 20, D['knee'] + 20, p[1])
def w_sock(p): w = 1 - ss(D['ankle'] - 6, D['ankle'] + 18, p[1]); q = knee(p); return [(B['footL'], w), (B['shinL'], (1 - w) * q), (B['legL'], (1 - w) * (1 - q))]
def w_arm(p): return two('foreL', 'armL', ss(D['elbow'] - 15, D['elbow'] + 15, D['arm'] - p[1]))
def w_neck(p): w = ss(K['collar'] - 6, K['chin'] + 16, p[1]) if p[1] < K['chin'] + 16 else 1.; return two('head', 'chest', w)
hx = lambda h: tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)); lin = lambda c: tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c)

bpy.ops.wm.read_factory_settings(use_empty=True)
def faceuv(p):  # the drawn face wraps round the head by angle
    f = np.arctan2(p[0] / WW, p[2] / (K['F'] - 2)); return (np.clip(.5 + f * WW / 184., .004, .996), np.clip((p[1] - CH + 10) / 184., .004, .996)) if p[2] > -20 and p[1] > CH + 2 and abs(p[0]) < WW + 5 else (.004, .02)
zc = K['B']; part('head', head, (-WW - 24, K['collar'] - 30, -zc - 10), (WW + 24, SK + 8, K['F'] + 14), 2, 2500, 'white', w_neck, soft=(0, CH + 78 * HS, -6, .8), uv=faceuv, ao=.22, relax=4)
hb = lambda p: [(B['head'], 1.)]; blowy = lambda p: .75 * ss(84, 124, np.linalg.norm((p[0], (p[1] - CH - 86 * HS) * .9, p[2] + 4)))
if NAME == 'RAKA': part('hair', hair_RAKA, (-116, 660, -128), (112, 894, 116), 1.8, 5600, HAIR, hb, flap=blowy, relax=1, ao=.6)
if NAME == 'SARI':
    part('hair', hair_SARI, (-86, 496, -92), (86, 672, 96), 1.8, 3000, HAIR, hb, flap=lambda p: .5 * ss(600, 550, p[1]) * ss(20, 50, p[2]), relax=1, ao=.6); wt = lambda p: two('tail', 'head', ss(4, 30, np.hypot(p[1] - 652, p[2] + 46)))
    part('tail', tail_SARI, (-52, 474, -166), (66, 716, -30), 1.8, 1900, HAIR, wt, flap=lambda p: ss(640, 490, p[1]) * .8, relax=1, ao=.5); part('tie', tie_SARI, (-30, 624, -78), (30, 688, -18), 1.7, 360, TRIM, hb, relax=1, ao=.2)
if NAME == 'BIMA': part('hair', hair_BIMA, (-124, 588, -138), (124, 806, 112), 2, 5800, HAIR, hb, relax=1, ao=.65); part('band', band_BIMA, (-84, 600, -96), (84, 724, 92), 1.8, 1100, TRIM, hb, relax=1, ao=.2)
if NAME == 'LULU': part('hair', hair_LULU, (-110, 556, -112), (110, 762, 104), 1.9, 5200, HAIR, hb, flap=lambda p: .9 * ss(690, 580, p[1]), relax=1, ao=.55)
tl = np.radians(LIFT); ax = A((np.sin(tl), -np.cos(tl), 0)); cuff = A(ARM) + ax * 49.5
part('shirt', shirt, (-150, 414, -62), (150, 672, 74), 2.1, 3000, SHIRT, w_shirt, cuts=[(tuple(cuff), tuple(ax)), (tuple(cuff * A((-1, 1, 1))), tuple(ax * A((-1, 1, 1))))], paint=lambda c, n: TRIM if ((A((abs(c[0]), c[1], c[2])) - cuff) @ ax) > 0 and abs(c[0]) > 80 else None, flap=lambda p: (1 - ss(414, 424 + .62 * 234, p[1])) ** 1.15 * (1 - ss(84, 96, abs(p[0]))), relax=4, ao=.4, cloth=(424 - 6, 252, 77 * 1.08, .5))
part('collar', collar, (-50, 612, -50), (50, 676, 62), 1.6, 620, TRIM, lambda p: [(B['chest'], 1.)], relax=2, ao=.25)
part('shorts', shorts, (-104, 288, -60), (104, 454, 70), 2.1, 1900, SHORTS, w_shorts, cuts=[((0, 0, -4), (0, 0, 1)), ((0, 0, 14), (0, 0, 1))], paint=lambda c, n: STRIPE if -4 < c[2] < 14 and abs(n[0]) > .5 and c[0] * n[0] > 0 and abs(c[0]) > 50 else None, flap=lambda p: -.5 * ss(343, 297, p[1]) if p[1] < 343 else 0, relax=4, ao=.4, cloth=(290, 164, 104, 0))
part('leg', leg, (8, 190, -42), (92, 344, 46), 2.2, 520, SKIN, lambda p: two('shinL', 'legL', knee(p)), mirror=True, relax=3, ao=.25)
part('sock', sock, (12, 44, -48), (94, 228, 44), 1.8, 1000, SOCK, w_sock, cuts=[((0, 193, 0), (0, 1, 0))], paint=lambda c, n: SOCK2 if 188 < c[1] < 193 else None, mirror=True, relax=2, ao=.35)
part('upper', upper, (10, 2, -58), (104, 92, 114), 1.8, 950, SHOE, lambda p: [(B['footL'], 1.)], cuts=[((0, 0, z), (0, .42, 1)) for z in (8, 15, 22, 29)] + [((0, 0, 72), (0, -.25, 1))], paint=lambda c, n: TOE if c[2] - .25 * c[1] > 72 else MARK if (8 < c[2] + .42 * c[1] < 15 or 22 < c[2] + .42 * c[1] < 29) and abs(n[0]) > .45 and 20 < c[1] < 52 and (c[0] - 56) * n[0] > 0 else None, mirror=True, relax=2, ao=.35)
part('sole', sole, (6, -6, -58), (108, 32, 116), 1.9, 560, SOLE, lambda p: [(B['footL'], 1.)], mirror=True, relax=2, ao=.2)
part('laces', laces, (24, 36, 8), (88, 84, 70), 1.35, 460, 'lace', lambda p: [(B['footL'], 1.)], mirror=True, relax=1, ao=.45, lined=False)
part('arm', arm, (50, 372, -34), (108, 600, 42), 1.6, 1750, SKIN, w_arm, cuts=[((0, 622 - 171, 0), (0, 1, 0))], paint=lambda c, n: HAND if c[1] < 622 - 171 else None, mirror=True, lift=True, relax=2, ao=.35)

# ---- soft contact shade, worked out by Cycles for each part alone -------------------------------------------------
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = 26
for p in parts:
    for q in parts: q['ob'].hide_render = q is not p
    me = p['ob'].data; a = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = a; mt = bpy.data.materials.new('m'); me.materials.clear(); me.materials.append(mt); bpy.context.view_layer.objects.active = p['ob']; p['ob'].select_set(True); bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); p['ob'].select_set(False)

for p in parts:
    if p['name'] in FIT: me = p['ob'].data; me.vertices.foreach_set('co', FIT[p['name']](p['src']).ravel()); me.update()
# ---- gather, mirror, write ----------------------------------------------------------------------------------------
out = {k: dict(pos=[], nor=[], pal=[], uv=[], bi=[], bw=[], flap=[], idx=[], lined=0) for k in ('head', 'body')}
swap = {B[a + 'L']: B[a + 'R'] for a in ('arm', 'fore', 'leg', 'shin', 'foot')}
for p in sorted(parts, key=lambda p: not p['lined']):  # the ones without an ink line come last
    me = p['ob'].data; o = out['head' if p['name'] == 'head' else 'body']; ao = [c.color[0] for c in me.color_attributes['ao'].data]
    for side in ((1, -1) if p['mirror'] else (1,)):
        seen = {}
        for f in me.polygons:
            c, n = p['src'][list(f.vertices)].mean(0), p['fn'][f.index]; col = (p['paint'](c, n) if p['paint'] else None) or p['col']; tri = []; pic = None
            if p['cloth'] and col == p['col'] and abs(c[0]) < (76 if p['name'] == 'shirt' else 200) and abs(n[1]) < .8: pic = int(n[2] < 0)
            for vi in f.vertices:
                key = (vi, col, pic)
                if key not in seen:
                    v = me.vertices[vi]; q = np.array(v.co); m = np.array(v.normal); g = p['src'][vi]; wt = p['bone'](g); fl = p['flap'](g) if p['flap'] else 0; u = p['uv'](g) if p['uv'] else (.998, .002)
                    if pic is not None: y0, hh, wd, v0 = p['cloth']; u = ((pic + np.clip(.5 + (-1 if pic else 1) * g[0] / (2 * wd) * .976, .01, .985)) / 2, v0 + .5 * np.clip((g[1] - y0) / hh, .02, .99))
                    if p['soft']: s = p['soft']; r = q - A(s[:3]); r /= np.linalg.norm(r); k = s[3] * ss(CH + 14, CH + 38, q[1]); m = m * (1 - k) + r * k; m /= np.linalg.norm(m)
                    if p['lift']: a = np.radians(LIFT); R = A([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]]); q = R @ (q - A(KARM)) + A(KARM); m = R @ m
                    if side < 0: q = q * A((-1, 1, 1)); m = m * A((-1, 1, 1)); wt = [(swap.get(b, b), w) for b, w in wt]
                    s = 1 - p['ao'] * ss(1, .25, ao[vi]) if ao[vi] < 1 else 1.; wt = sorted([x for x in wt if x[1] > .004], key=lambda x: -x[1])[:3]; W = sum(x[1] for x in wt); wt = [(b, w / W) for b, w in wt] + [(0, 0.)] * (4 - len(wt))
                    seen[key] = len(o['pos']); o['pos'].append(q); o['nor'].append(m); o['pal'].append([PALETTE.index(col) if pic is None else 0, s]); o['uv'].append(u); o['bi'].append([x[0] for x in wt]); o['bw'].append([x[1] for x in wt]); o['flap'].append(fl)
                tri.append(seen[key])
            if side < 0: tri = tri[::-1]
            o['idx'] += tri
            if p['lined']: o['lined'] += 3
b64 = lambda a: base64.b64encode(a.tobytes()).decode(); js = {'lift': LIFT}; total = 0
for k, o in out.items():
    N = A(o['nor']); q = lambda a, s, t: np.round(np.clip(A(a, float) * s, np.iinfo(t).min, np.iinfo(t).max)).astype(t); assert len(o['pos']) < 65536
    js[k] = dict(pos=b64(q(o['pos'], 32, np.int16)), nor=b64(q(N, 127, np.int8)), pal=b64(q(A(o['pal']) * A((1 / 255, 1)), 255, np.uint8)), uv=b64(q(o['uv'], 65535, np.uint16)), bi=b64(q(o['bi'], 1, np.uint8)), bw=b64(q(o['bw'], 255, np.uint8)), flap=b64(q(o['flap'], 100, np.int8)), idx=b64(A(o['idx'], np.uint16)), lined=o['lined']); total += len(o['idx']) // 3; print(k, len(o['pos']), 'points', len(o['idx']) // 3, 'tris')
F = os.path.join(HERE, '..', 'models', NAME.lower() + '.js'); os.makedirs(os.path.dirname(F), exist_ok=True); js['palette'] = PALETTE
open(F, 'w').write('// Made by blender/kids.py - change that, not this.\n(window.MODELS = window.MODELS || {}).' + NAME + ' = ' + json.dumps(js, separators=(',', ':')) + ';\n'); print(NAME, 'total', total, os.path.getsize(F) // 1024, 'KB')
