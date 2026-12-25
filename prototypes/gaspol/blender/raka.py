# Builds RAKA in Blender without a window, from the measurements of references/raka-sheet.png, and writes ../raka.js.
#   python blender/raka.py [picture folder]      (needs: pip install bpy==5.1.2 scikit-image)
# The joints are those of kids3d.js, so every move already made still fits. Arms are modelled lifted by LIFT degrees.
import sys, os, json, base64, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy, bmesh
from sculpt import *
HERE = os.path.dirname(os.path.abspath(__file__)); PIX = sys.argv[1] if len(sys.argv) > 1 else None
LIFT = 48
D = dict(chin=674, skull=836, eyeY=739, W=57, F=68, collar=658, arm=622, hem=424, shortHem=297, hip=399, knee=258, sock0=220, ankle=62, armX=71.4, foreX=77.3, elbow=112, wrist=172)
SKIN, SKIN2, HAIR, SHIRT, TRIM, SHORTS, STRIPE, SOCK, SOCK2, SHOE, SOLE, MARK = '#ea9c69', '#cf7f55', '#33272a', '#f0623a', '#ffd22e', '#4a2f63', '#74486f', '#ffd22e', '#d9a21c', '#ddd4c9', '#bfae9b', '#857d79'
B = dict(body=0, head=1, armL=2, foreL=3, armR=4, foreR=5, legL=6, shinL=7, legR=8, shinR=9, footL=10, footR=11, tail=12, chest=13)
X, Y, Z = (lambda P: P[..., 0]), (lambda P: P[..., 1]), (lambda P: P[..., 2])
def fold(P, a, b, w, h):  # a soft crease in cloth from a to b
    return h * np.exp(-(np.maximum(capsule(P, a, b, 0, 0), 0) / w) ** 2)

# ---- shapes ----------------------------------------------------------------------------------------------------
def skull(P):
    d = ellipsoid(P, (0, 763, -9), (61, 72, 69)); d = smin(d, ellipsoid(P, (0, 724, 15), (54.5, 46, 50)), 26); d = smin(d, ellipsoid(P, (0, 693, 27), (33, 20, 33)), 24)
    return d
def head(P):
    x = np.abs(X(P)); Q = np.stack([x, Y(P), Z(P)], -1); d = skull(P)
    d = smax(d, -ellipsoid(Q, (28, 741, 76), (17, 13, 13)), 14)  # the eyes sit in a shallow bowl
    d = smin(d, ellipsoid(Q, (33, 716, 41), (17, 13, 17)), 16)   # cheeks
    d = smin(d, chain(P, [(0, 735, 58), (0, 722, 65), (0, 717, 69.5)], [3.5, 4.4, 5]), 9)
    e = ellipsoid(rot(Q, (62, 720, -12), 13), (63, 720, -13), (8.5, 21, 15)); e = smax(e, -ellipsoid(Q, (74, 722, -8), (6.5, 12.5, 9)), 4); e = smin(e, ellipsoid(Q, (65, 715, -5), (5, 7, 4)), 5)
    d = smin(d, e, 6)
    neck = tube(P, [[632, 0, -8, 34, 27], [648, 0, -7, 26, 24], [664, 0, -6, 23, 22], [690, 0, -5, 23, 23], [715, 0, -5, 22, 24]]); return smin(d, neck, 12)
def hair(P):
    f = np.arctan2(np.abs(X(P)), Z(P) + 6); line = np.interp(f, [0, .5, .8, 1.05, 1.25, 1.5, 1.75, 2.05, 2.5, 3.2], [800, 794, 776, 748, 736, 746, 742, 712, 694, 686])
    cap = smax(skull(P) - 10, (line - Y(P)) * .8, 7); cap = smin(cap, smax(ellipsoid(P, (0, 780, -22), (73, 62, 76)), (line + 10 - Y(P)) * .8, 8), 12); cap = smin(cap, ellipsoid(P, (2, 812, 14), (52, 30, 46)), 16)
    L = []; R = ((0, .25), (.16, .74), (.38, 1), (.64, .8), (.86, .38), (1, .04))
    T = lambda w, t, *p, o=None, k=4: L.append((lock(P, p, w, t, o or (p[1][0] * 1., p[1][1] - 768., p[1][2] + 8.), R), k))
    # fringe: parted on the kid's left, swept over the brow
    T(30, 13, (44, 816, 22), (4, 836, 60), (-34, 808, 76), (-58, 778, 65), (-67, 750, 46)); T(24, 11, (44, 818, 30), (22, 828, 66), (-2, 800, 83), (-27, 760, 79)); T(14, 8, (42, 814, 38), (36, 808, 70), (24, 788, 80), (6, 768, 81))
    T(23, 11, (38, 822, 20), (58, 816, 46), (68, 790, 50), (68, 757, 40)); T(20, 10, (-46, 806, 14), (-68, 786, 32), (-73, 764, 27), (-70, 738, 16)); T(18, 9, (48, 808, 8), (70, 782, 26), (72, 760, 20), (68, 736, 12))
    T(18, 10, (-54, 796, 0), (-74, 776, 14), (-75, 754, 10), (-70, 728, 4)); T(18, 10, (54, 796, -2), (74, 774, 10), (74, 752, 6), (69, 728, 2))
    # crown: a wave thrown to the kid's right, tips flicking up
    T(30, 15, (36, 806, -6), (28, 854, -2), (-2, 866, 2), (-32, 880, 4), k=8); T(30, 15, (32, 812, 20), (-2, 848, 34), (-38, 846, 40), (-74, 860, 38), k=8); T(26, 13, (14, 816, 36), (-12, 842, 68), (-34, 838, 84), (-52, 848, 96), k=8)
    T(27, 14, (-20, 806, 0), (-58, 834, 6), (-84, 822, -8), (-106, 826, -26), k=8); T(25, 13, (-40, 790, -10), (-76, 798, -6), (-92, 780, -20), (-106, 764, -36), k=6); T(18, 10, (-50, 770, -6), (-76, 764, -4), (-86, 746, 0), (-92, 730, 2))
    T(28, 14, (24, 806, -26), (30, 850, -34), (20, 862, -54), (2, 874, -72), k=8); T(25, 13, (30, 806, -2), (62, 836, 0), (84, 828, -12), (100, 834, -30), k=8); T(25, 13, (42, 792, -12), (78, 802, -10), (92, 786, -26), (104, 778, -44), k=6); T(20, 10, (50, 772, -14), (76, 770, -12), (86, 752, -8), (96, 744, -6))
    # back: long leaves closing to a point at the nape
    T(36, 15, (0, 812, -26), (4, 828, -74), (6, 802, -100), (0, 754, -112), k=6); T(32, 14, (26, 806, -30), (42, 812, -76), (48, 784, -94), (54, 748, -100), k=6); T(32, 14, (-26, 806, -30), (-42, 812, -78), (-50, 786, -96), (-58, 752, -104), k=6)
    for s in (-1, 1):
        T(28, 12, (s * 42, 796, -18), (s * 72, 790, -46), (s * 76, 764, -62), (s * 78, 736, -74), k=6); T(23, 11, (s * 52, 768, -26), (s * 71, 752, -40), (s * 67, 728, -48), (s * 60, 700, -50)); T(25, 11, (s * 24, 770, -66), (s * 34, 746, -80), (s * 31, 720, -72), (s * 27, 692, -52))
    T(27, 12, (0, 776, -72), (0, 746, -86), (0, 714, -74), (0, 676, -38))
    d = cap
    for e, k in L: d = smin(d, e, k)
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
    m2.shade_smooth(); parts.append(dict(name=name, ob=ob, col=col, bone=bone, paint=paint, flap=flap, mirror=mirror, soft=soft, ao=ao, lined=lined, lift=lift, uv=uv, cloth=cloth)); ob.select_set(False); print(name, len(m2.polygons), 'tris', round(time.time() - t0, 1), 's')

two = lambda a, b, w: [(B[a], w), (B[b], 1 - w)]
def w_shirt(p):
    s = 'L' if p[0] > 0 else 'R'; q = np.array([abs(p[0]), p[1], p[2]]); a = rot(q, ARM, -LIFT); d = ARM[1] - a[1]; out = q[0]
    wa = ss(-30, 34, d + (a[0] - 74) * .35) * ss(50, 82, out) * ss(520, 566, p[1] + max(0, out - 66) * 2.2); wc = ss(424 + 28, 424 + 128, p[1]); return [(B['arm' + s], wa), (B['chest'], (1 - wa) * wc), (B['body'], (1 - wa) * (1 - wc))]
def w_shorts(p):
    s = 'L' if p[0] > 0 else 'R'; w = (1 - ss(D['hip'] - 44, D['hip'] + 16, p[1])) * ss(-4, 12, abs(p[0])); return two('leg' + s, 'body', w)
knee = lambda p: 1 - ss(D['knee'] - 20, D['knee'] + 20, p[1])
def w_sock(p): w = 1 - ss(D['ankle'] - 6, D['ankle'] + 18, p[1]); q = knee(p); return [(B['footL'], w), (B['shinL'], (1 - w) * q), (B['legL'], (1 - w) * (1 - q))]
def w_arm(p): return two('foreL', 'armL', ss(D['elbow'] - 15, D['elbow'] + 15, D['arm'] - p[1]))
def w_neck(p): w = ss(D['collar'] - 6, D['chin'] + 16, p[1]) if p[1] < D['chin'] + 16 else 1.; return two('head', 'chest', w)
hx = lambda h: tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)); lin = lambda c: tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c)

bpy.ops.wm.read_factory_settings(use_empty=True)
def faceuv(p):  # the drawn face wraps round the head by angle
    f = np.arctan2(p[0] / 57., (p[2] - 0) / 66.); return (np.clip(.5 + f * 57 / 184., .004, .996), np.clip((p[1] - 674 + 10) / 184., .004, .996)) if p[2] > -20 and p[1] > 676 and abs(p[0]) < 62 else (.004, .02)
part('head', head, (-86, 628, -86), (86, 844, 84), 2, 2500, '#ffffff', w_neck, soft=(0, 752, -6, .8), uv=faceuv, ao=.22, relax=4)
part('hair', hair, (-116, 664, -126), (116, 890, 112), 1.9, 4700, HAIR, lambda p: [(B['head'], 1.)], flap=lambda p: .75 * ss(84, 124, np.linalg.norm((p[0], (p[1] - 760) * .9, p[2] + 4))) + (.2 if p[1] < 720 else 0), relax=2, ao=.55)
tl = np.radians(LIFT); ax = A((np.sin(tl), -np.cos(tl), 0)); cuff = A(ARM) + ax * 49.5
part('shirt', shirt, (-150, 414, -62), (150, 672, 74), 2.1, 3000, SHIRT, w_shirt, cuts=[(tuple(cuff), tuple(ax)), (tuple(cuff * A((-1, 1, 1))), tuple(ax * A((-1, 1, 1))))], paint=lambda c, n: TRIM if ((A((abs(c[0]), c[1], c[2])) - cuff) @ ax) > 0 and abs(c[0]) > 80 else None, flap=lambda p: (1 - ss(414, 424 + .62 * 234, p[1])) ** 1.15 * (1 - ss(84, 96, abs(p[0]))), relax=4, ao=.4, cloth=(424 - 6, 252, 77 * 1.08, .5))
part('collar', collar, (-50, 612, -50), (50, 676, 62), 1.6, 620, TRIM, lambda p: [(B['chest'], 1.)], relax=2, ao=.25)
part('shorts', shorts, (-104, 288, -60), (104, 454, 70), 2.1, 1900, SHORTS, w_shorts, cuts=[((0, 0, -4), (0, 0, 1)), ((0, 0, 14), (0, 0, 1))], paint=lambda c, n: STRIPE if -4 < c[2] < 14 and abs(n[0]) > .5 and c[0] * n[0] > 0 and abs(c[0]) > 50 else None, flap=lambda p: -.5 * ss(343, 297, p[1]) if p[1] < 343 else 0, relax=4, ao=.4, cloth=(290, 164, 104, 0))
part('leg', leg, (8, 190, -42), (92, 344, 46), 2.2, 520, SKIN, lambda p: two('shinL', 'legL', knee(p)), mirror=True, relax=3, ao=.25)
part('sock', sock, (12, 44, -48), (94, 228, 44), 1.8, 1000, SOCK, w_sock, cuts=[((0, 193, 0), (0, 1, 0))], paint=lambda c, n: SOCK2 if 188 < c[1] < 193 else None, mirror=True, relax=2, ao=.35)
part('upper', upper, (10, 2, -58), (104, 92, 114), 1.8, 950, SHOE, lambda p: [(B['footL'], 1.)], cuts=[((0, 0, z), (0, .42, 1)) for z in (8, 15, 22, 29)], paint=lambda c, n: MARK if (8 < c[2] + .42 * c[1] < 15 or 22 < c[2] + .42 * c[1] < 29) and abs(n[0]) > .45 and 20 < c[1] < 52 and (c[0] - 56) * n[0] > 0 else None, mirror=True, relax=2, ao=.35)
part('sole', sole, (6, -6, -58), (108, 32, 116), 1.9, 560, SOLE, lambda p: [(B['footL'], 1.)], mirror=True, relax=2, ao=.2)
part('laces', laces, (24, 36, 8), (88, 84, 70), 1.35, 460, '#fffaf0', lambda p: [(B['footL'], 1.)], mirror=True, relax=1, ao=.45, lined=False)
part('arm', arm, (50, 372, -34), (108, 600, 42), 1.6, 1750, SKIN, w_arm, mirror=True, lift=True, relax=2, ao=.35)

# ---- soft contact shade, worked out by Cycles for each part alone -------------------------------------------------
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = 26
for p in parts:
    for q in parts: q['ob'].hide_render = q is not p
    me = p['ob'].data; a = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = a; mt = bpy.data.materials.new('m'); me.materials.clear(); me.materials.append(mt); bpy.context.view_layer.objects.active = p['ob']; p['ob'].select_set(True); bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); p['ob'].select_set(False)

# ---- gather, mirror, write ----------------------------------------------------------------------------------------
out = {k: dict(pos=[], nor=[], col=[], uv=[], bi=[], bw=[], flap=[], idx=[], lined=[]) for k in ('head', 'body')}
swap = {B[a + 'L']: B[a + 'R'] for a in ('arm', 'fore', 'leg', 'shin', 'foot')}
for p in parts:
    me = p['ob'].data; o = out['head' if p['name'] == 'head' else 'body']; ao = [c.color[0] for c in me.color_attributes['ao'].data]
    for side in ((1, -1) if p['mirror'] else (1,)):
        seen = {}
        for f in me.polygons:
            c, n = np.array(f.center), np.array(f.normal); col = (p['paint'](c, n) if p['paint'] else None) or p['col']; tri = []; pic = None
            if p['cloth'] and col == p['col'] and abs(c[0]) < (76 if p['name'] == 'shirt' else 200) and abs(n[1]) < .8: pic = int(n[2] < 0)
            for vi in f.vertices:
                key = (vi, col, pic)
                if key not in seen:
                    v = me.vertices[vi]; q = np.array(v.co); m = np.array(v.normal); wt = p['bone'](q); fl = p['flap'](q) if p['flap'] else 0; u = p['uv'](q) if p['uv'] else (.998, .002)
                    if pic is not None: y0, hh, wd, v0 = p['cloth']; u = ((pic + np.clip(.5 + (-1 if pic else 1) * q[0] / (2 * wd) * .976, .01, .985)) / 2, v0 + .5 * np.clip((q[1] - y0) / hh, .02, .99))
                    if p['soft']: s = p['soft']; r = q - A(s[:3]); r /= np.linalg.norm(r); k = s[3] * ss(688, 712, q[1]); m = m * (1 - k) + r * k; m /= np.linalg.norm(m)
                    if p['lift']: a = np.radians(LIFT); R = A([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]]); q = R @ (q - A(ARM)) + A(ARM); m = R @ m
                    if side < 0: q = q * A((-1, 1, 1)); m = m * A((-1, 1, 1)); wt = [(swap.get(b, b), w) for b, w in wt]
                    s = 1 - p['ao'] * ss(1, .25, ao[vi]) if ao[vi] < 1 else 1.; base = lin(hx(col)) if pic is None else (1, 1, 1); tint = (s ** .85, s, s ** .9); wt = sorted([x for x in wt if x[1] > .004], key=lambda x: -x[1])[:3]; W = sum(x[1] for x in wt); wt = [(b, w / W) for b, w in wt] + [(0, 0.)] * (4 - len(wt))
                    seen[key] = len(o['pos']); o['pos'].append(q); o['nor'].append(m); o['col'].append([base[i] * tint[i] for i in range(3)]); o['uv'].append(u); o['bi'].append([x[0] for x in wt]); o['bw'].append([x[1] for x in wt]); o['flap'].append(fl)
                tri.append(seen[key])
            if side < 0: tri = tri[::-1]
            o['idx'] += tri
            if p['lined']: o['lined'] += tri
b64 = lambda a: base64.b64encode(a.tobytes()).decode(); js = {'lift': LIFT}; total = 0
for k, o in out.items():
    N = A(o['nor']); q = lambda a, s, t: np.round(np.clip(A(a, float) * s, np.iinfo(t).min, np.iinfo(t).max)).astype(t); assert len(o['pos']) < 65536
    js[k] = dict(pos=b64(q(o['pos'], 32, np.int16)), nor=b64(q(N, 127, np.int8)), col=b64(q(np.sqrt(A(o['col'])), 255, np.uint8)), uv=b64(q(o['uv'], 65535, np.uint16)), bi=b64(q(o['bi'], 1, np.uint8)), bw=b64(q(o['bw'], 255, np.uint8)), flap=b64(q(o['flap'], 100, np.int8)), idx=b64(A(o['idx'], np.uint16)), lined=b64(A(o['lined'], np.uint16))); total += len(o['idx']) // 3; print(k, len(o['pos']), 'points', len(o['idx']) // 3, 'tris')
open(os.path.join(HERE, '..', 'raka.js'), 'w').write('// Made by blender/raka.py - change that, not this.\n(window.MODELS = window.MODELS || {}).RAKA = ' + json.dumps(js, separators=(',', ':')) + ';\n'); print('total', total, os.path.getsize(os.path.join(HERE, '..', 'raka.js')) // 1024, 'KB')
