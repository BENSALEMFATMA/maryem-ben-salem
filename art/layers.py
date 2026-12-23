"""Second step: clean the matte, extend the desk, build the eye atlases. Usage: python layers.py <debug_dir>"""
import sys, json, numpy as np, cv2
from PIL import Image
dbg = sys.argv[1]
img = np.load(dbg + '/clean.npy').astype(np.float32); z = np.load(dbg + '/matte.npz')
a, f = z['a'].astype(np.float32), (z['f'] * 255).astype(np.float32)
H, W = a.shape; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
ss = lambda lo, hi, v: (lambda t: t*t*(3-2*t))(np.clip((v-lo)/(hi-lo), 0, 1))
fg = np.asarray(Image.open(dbg + '/fg.png')) > 0

# background estimate from pixels that are certainly backdrop
sure = (cv2.dilate(fg.astype(np.uint8), np.ones((45, 45))) == 0).astype(np.float32)
num = cv2.GaussianBlur(img * sure[..., None], (0, 0), 45); den = cv2.GaussianBlur(sure, (0, 0), 45)
bg = num / (den[..., None] + 1e-5)
den_img = cv2.bilateralFilter(img, 7, 14, 4)
diff = np.linalg.norm(den_img - bg, axis=2)
core = cv2.erode(fg.astype(np.uint8), np.ones((9, 9))).astype(np.float32); core = cv2.GaussianBlur(core, (0, 0), 1.5)
hair = (yy < 600) & (xx > 340) & (xx < 900)
lim = np.maximum(core, ss(16, 46, diff))
a2 = np.where(hair, np.minimum(a, lim), a)
sm = cv2.GaussianBlur(a2, (0, 0), 1.0); edge = (1 - core) * hair
a2 = a2 * (1 - edge) + sm * edge
ch = np.zeros((H, W), np.uint8)
cv2.fillPoly(ch, [np.array([(392,585),(424,600),(446,640),(446,690),(428,712),(416,690),(414,636),(396,600)], np.int32)], 1)
ch = cv2.GaussianBlur(ch.astype(np.float32), (0, 0), .8); a2 = np.maximum(a2, ch); f = f*(1-ch[..., None]) + img*ch[..., None]
nn, lab, st, _ = cv2.connectedComponentsWithStats((a2 > .08).astype(np.uint8))
a2[lab != 1 + np.argmax(st[1:, 4])] = 0

# extend the desk on both sides along its own slope
L, R, s = 640, 448, .102
def side(x0, dx, sign):
    col = f[:, x0-3:x0+4].mean(1); ca = a2[:, x0-3:x0+4].mean(1)
    ys = np.arange(H)[:, None] + sign * s * dx[None, :]
    ys = np.clip(ys, 0, H-1); i = np.floor(ys).astype(int); j = np.minimum(i+1, H-1); t = ys - i
    c = col[i]*(1-t[..., None]) + col[j]*t[..., None]
    return c, ca[i]*(1-t) + ca[j]*t
lc, la = side(5, np.arange(L, 0, -1).astype(np.float32) + 4, -1)
rc, ra = side(W-6, np.arange(1, R+1).astype(np.float32) + 5, 1)
rgb = np.concatenate([lc, f, rc], 1); al = np.concatenate([la, a2, ra], 1)
rgb[al < .004] = 0
rgba = np.dstack([rgb, al*255]).clip(0, 255).astype(np.uint8)
Image.fromarray(rgba).save('public/hero.webp', quality=90, alpha_quality=95, method=6)
# phones: only the part they show
Image.fromarray(rgba[:, L:L+W]).save('public/hero-still.webp', quality=88, alpha_quality=92, method=6)

# ---- eyes ----
E = [dict(c=(634.8, 270.8), r=16.6,
  top=[(601,257),(605,257),(610,254),(617,252),(625,250.6),(635,250.6),(645,253.4),(650,256.6),(655,263),(659,273),(661,283),(662,290)],
  up=[(601,260),(609,268),(612,264.5),(617,261),(625,257.6),(632,256.2),(640,257),(648,261),(653,266),(657,272.5),(659.3,281),(660.3,290)],
  lo=[(601,260),(609,268),(611,273),(615,277.4),(622,282),(630,286),(638,288),(644,289.6),(650,290.4),(657,290.6),(660.3,290)],
  # the lid reaches a little past the opening, over the inner lash line
  lid=dict(top=[(655,263),(659,272),(661,277),(663.5,281)], up=[(657,272.5),(659.3,281),(663.5,283)], lo=[(657,290.6),(663.5,290.6)])),
 dict(c=(722, 292.8), r=15.9,
  top=[(705,300),(707,293),(711,286),(716,281),(722,278.4),(729,277.6),(736,278.4),(743,280.6),(749,284.6),(753,289),(757,295)],
  up=[(705,303),(706.8,299.5),(708.5,294),(711,289),(716,284),(722,281),(729,281),(735,283),(741,286.3),(746,291.3),(749,298),(757,298)],
  lo=[(705,303),(711,305.2),(717,307.6),(724,309.6),(731,311),(738,311),(744,308),(748,303),(749,298),(757,298)])]
K = 4; X0, Y0, CW, CH = 595, 235, 180, 85
crop = cv2.resize(img[Y0:Y0+CH, X0:X0+CW], None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC)
gy, gx = np.mgrid[0:CH*K, 0:CW*K].astype(np.float32); gx = (gx+.5)/K + X0 - 0; gy = (gy+.5)/K + Y0
clean = crop.copy(); mask = np.zeros(gx.shape, np.float32); irises = []; lids = []; skins = []; hole = np.zeros(gx.shape, bool)
it = lambda pts, x: np.interp(x, [p[0] for p in pts], [p[1] for p in pts])
g1 = lambda v: np.convolve(np.pad(v, 3, 'edge'), [1/7]*7, 'valid')
for n, e in enumerate(E):
    xs = np.linspace(e['up'][0][0], e['up'][-1][0], 48)
    t, u, l = g1(it(e['top'], xs)), g1(it(e['up'], xs)), g1(it(e['lo'], xs)); l = np.maximum(l, u); t = np.minimum(t, u)
    U, Lo = np.interp(gx, xs, u), np.interp(gx, xs, l); inx = (gx >= xs[0]) & (gx <= xs[-1])
    m = np.clip((gy-U)/.7, 0, 1) * np.clip((Lo-gy)/.7, 0, 1) * inx * (Lo-U > 1.2)
    mask = np.maximum(mask, m)
    lum = crop.mean(2); dist = np.hypot(gx-e['c'][0], gy-e['c'][1])
    vis = (m > .9) & (lum > 150) & (dist > e['r']+1.5) & (gy > U+3)
    v3 = vis.astype(np.float32)
    wh = cv2.GaussianBlur(crop * v3[..., None], (0, 0), 26) / (cv2.GaussianBlur(v3, (0, 0), 26)[..., None] + 1e-6)
    far = crop[vis].mean(0); near = np.clip(cv2.GaussianBlur(v3, (0, 0), 26) * 12, 0, 1)[..., None]
    wh = np.clip(wh * near + far * (1 - near), 0, 240); shade = .62 + .38*ss(0, 8, gy-U); wh = wh*shade[..., None]
    keep = ss(e['r']+.8, e['r']+6, dist)[..., None] * ss(110, 165, lum)[..., None]
    clean = np.where(m[..., None] > 0, wh*(1-keep) + crop*keep, clean)
    if 'lid' in e:
        ov = lambda k_: [p for p in e[k_] if p[0] < e['lid'][k_][0][0]] + e['lid'][k_]
        xs = np.linspace(e['up'][0][0], 663.5, 48); t, u, l = (g1(it(ov(k_), xs)) for k_ in ('top', 'up', 'lo')); l = np.maximum(l, u); t = np.minimum(t, u)
    # where the lid starts: the highest lash edge nearby, so no trace of the open lashes stays
    fine = np.linspace(xs[0], xs[-1], 400); ft = np.interp(fine, xs, t)
    topc = g1(np.array([ft[np.abs(fine-x) <= 3.2].min() for x in xs]) - 1.2)
    skins.append([round(float(c_), 2) for c_ in topc])
    T, B_ = np.interp(gx, xs, topc), np.interp(gx, xs, l)
    hole |= (gx >= xs[0]-1) & (gx <= xs[-1]+.6) & (gy > T-.6) & (gy < B_+3)
    lids.append(dict(x0=float(xs[0]), x1=float(xs[-1]), v=[[round(float(q), 2) for q in w] for w in zip(t, u, l)]))
    # iris disc, completed under the lid with its own dark rim
    S2 = 20*K; ix, iy = np.meshgrid((np.arange(2*S2)+.5)/K - 20, (np.arange(2*S2)+.5)/K - 20)
    src = cv2.remap(crop, ((ix+e['c'][0]-X0)*K-.5).astype(np.float32), ((iy+e['c'][1]-Y0)*K-.5).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    rr = np.hypot(ix, iy); rim = np.array([38, 20, 18], np.float32)
    lm = src.mean(2); gl = np.hypot(ix+(5.3 if n == 0 else 4), iy+(5.9 if n == 0 else 3.4)) < 4
    w = (ss(95, 130, lm) * ~gl)[..., None]; src = src*(1-w) + rim*w
    w = (ss(e['r']-2.2, e['r']-.6, rr)*.75)[..., None]; src = src*(1-w) + rim*w
    irises.append(np.dstack([src, 255*(1-ss(e['r']-.7, e['r']+.5, rr))]))
# closed-lid skin: a smooth membrane stretched between the skin pixels around each eye
known = (~hole & (cv2.GaussianBlur(crop, (0, 0), 2).mean(2) > 125)).astype(np.float32)
small = lambda q_: cv2.resize(q_, (CW*2, CH*2), interpolation=cv2.INTER_AREA)
kn = (small(known) > .99).astype(np.float32); c2 = small(crop); fill = np.zeros_like(c2); got = np.zeros_like(kn)
for sg in (2, 5, 12, 30):
    d_ = cv2.GaussianBlur(kn, (0, 0), sg); v_ = cv2.GaussianBlur(c2*kn[..., None], (0, 0), sg)/(d_[..., None]+1e-6)
    new = (got == 0) & (d_ > .02); fill[new] = v_[new]; got[new] = 1
fill = np.where(kn[..., None] > 0, c2, fill)
free = kn[..., None] == 0; ker = np.array([[0, .25, 0], [.25, 0, .25], [0, .25, 0]], np.float32)
for _ in range(2500): fill = np.where(free, cv2.filter2D(fill, -1, ker, borderType=cv2.BORDER_REPLICATE), fill)
skin = cv2.resize(cv2.GaussianBlur(fill, (0, 0), 1), (CW*K, CH*K), interpolation=cv2.INTER_CUBIC)
atlas = np.zeros((CH*K, CW*K + 160, 4), np.float32)
atlas[:, :CW*K] = np.dstack([clean, mask*255]); atlas[0:160, CW*K:] = irises[0]; atlas[170:330, CW*K:] = irises[1]
at = atlas.clip(0, 255).astype(np.uint8); Image.fromarray(at).save(dbg + '/eyes_rgba.png')
# colour and masks side by side, so transparent pixels keep their colour
both = np.concatenate([at[..., :3], np.repeat(at[..., 3:], 3, 2), np.pad(skin.clip(0, 255).astype(np.uint8), ((0, 0), (0, 160), (0, 0)), 'edge')], 0)
Image.fromarray(both).save('public/eyes.webp', quality=94, method=6)
json.dump(dict(ext=[L, W, R, H], crop=[X0, Y0, CW, CH], k=K, eyes=[dict(c=e['c'], r=e['r'], top=k_, **l) for e, l, k_ in zip(E, lids, skins)]), open('src/rig.json', 'w'))
Image.fromarray(both).save(dbg + '/both.png')
c = np.array([238, 232, 243.]); A = al[..., None]; C = (rgb*A + c*(1-A)).clip(0, 255).astype(np.uint8)
Image.fromarray(C).save(dbg + '/ext_light.png'); Image.fromarray(C[80:560, L+340:L+900]).resize((1120, 960), 3).save(dbg + '/hair.png')
