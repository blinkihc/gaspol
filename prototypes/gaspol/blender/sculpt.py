# Soft shapes as distance fields: parts melt into each other instead of being stuck on. Units are sheet pixels:
# y up from the soles, x the kid's left, z forward.
import numpy as np
A = np.array

def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def lerp(a, b, t): return a + (b - a) * t
def smin(a, b, k):  # melt two shapes together over k pixels
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def smax(a, b, k): return -smin(-a, -b, k)

def ellipsoid(P, c, r):
    r = A(r, float); q = (P - A(c, float)) / r; k0 = np.linalg.norm(q, axis=-1); k1 = np.linalg.norm(q / r, axis=-1)
    return np.where(k1 > 1e-9, k0 * (k0 - 1) / np.maximum(k1, 1e-9), -r.min())
def capsule(P, a, b, r0, r1):
    a, b = A(a, float), A(b, float); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - lerp(r0, r1, t)
def chain(P, pts, rs, k=0):
    d = None
    for i in range(len(pts) - 1):
        e = capsule(P, pts[i], pts[i + 1], rs[i], rs[i + 1]); d = e if d is None else (smin(d, e, k) if k else np.minimum(d, e))
    return d
def sample(rows, x):  # rows of [at, v0, v1...], eased between
    R = A(rows, float); o = np.argsort(R[:, 0]); R = R[o]; from scipy.interpolate import PchipInterpolator
    return PchipInterpolator(R[:, 0], R[:, 1:], axis=0)(np.clip(x, R[0, 0], R[-1, 0]))
def tube(P, rows, axis=1, sq=2.0):
    """rows: [along, centre x, centre z, half width, half depth]; sq > 2 is squarer."""
    y = P[..., axis]; v = sample(rows, y); u, w = (np.abs(P[..., 0] - v[..., 0]) / v[..., 2], np.abs(P[..., 2] - v[..., 1]) / v[..., 3])
    n = (u ** sq + w ** sq) ** (1 / sq); lo, hi = min(r[0] for r in rows), max(r[0] for r in rows)
    return np.maximum((n - 1) * np.minimum(v[..., 2], v[..., 3]), np.maximum(lo - y, y - hi))

def curve(path, n):
    P = A(path, float); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = []
    for s in np.linspace(0, len(P) - 1, n):
        i = min(int(s), len(P) - 2); t = s - i; a, b, c, d = Q[i:i + 4]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return A(out)
def lock(P, path, w, t, out, shape=((0, .62), (.3, 1), (.62, .8), (.86, .38), (1, .04)), n=12):
    """A lens-shaped lock of hair along a curve, wide in the middle and pointed at the end."""
    C = curve(path, n); k = np.linspace(0, 1, n); W = np.interp(k, *zip(*shape)) * w; H = np.maximum(np.interp(k, *zip(*shape)) ** .8 * t, .5); O = A(out, float); best = None
    lo, hi = C.min(0) - w - 8, C.max(0) + w + 8; box = np.all((P > lo) & (P < hi), axis=-1); d = np.full(P.shape[:-1], 60.); Q = P[box]
    for i in range(n - 1):
        a, b = C[i], C[i + 1]; v = b - a; L = v @ v; s = np.clip(((Q - a) @ v) / L, 0, 1); T = v / np.sqrt(L); S = np.cross(T, O); S /= np.linalg.norm(S) + 1e-9; N = np.cross(S, T)
        r = Q - a - s[..., None] * v; ww, hh = lerp(W[i], W[i + 1], s), lerp(H[i], H[i + 1], s); al = r @ T; x, y = np.abs(r @ S) / ww, np.abs(r @ N) / hh
        e = np.sqrt((((x ** 1.55 + y ** 1.55) ** (1 / 1.55) - 1) * np.minimum(ww, hh)).clip(0) ** 2 + al ** 2) + np.minimum(((x ** 1.55 + y ** 1.55) ** (1 / 1.55) - 1) * np.minimum(ww, hh), 0)
        best = e if best is None else np.minimum(best, e)
    d[box] = best; return d

def rot(P, piv, deg):  # turn points about a z axis through piv
    a = np.radians(deg); c, s = np.cos(a), np.sin(a); q = P - A(piv, float); return np.stack([c * q[..., 0] - s * q[..., 1], s * q[..., 0] + c * q[..., 1], q[..., 2]], -1) + A(piv, float)

def surface(f, lo, hi, step):
    from skimage.measure import marching_cubes
    ax = [np.arange(l, h + step, step) for l, h in zip(lo, hi)]; g = np.stack(np.meshgrid(*ax, indexing='ij'), -1); d = np.concatenate([f(s) for s in np.array_split(g, 8)], 0)
    v, t, _, _ = marching_cubes(d.astype(np.float32), 0, spacing=(step,) * 3); return v + A(lo, float), t
