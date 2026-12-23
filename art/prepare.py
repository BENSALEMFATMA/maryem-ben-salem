"""Builds the hero layers from original.webp. Usage: python prepare.py <out_dir> <debug_dir>"""
import sys, numpy as np, cv2
from PIL import Image
out, dbg = sys.argv[1], sys.argv[2]
img = np.asarray(Image.open('art/original.webp').convert('RGB')).astype(np.float32)
H, W = img.shape[:2]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

# 1. plain laptop lid: refit the lid gradient under the logo
d = np.hypot(xx - 867, yy - 650)
ring = (d > 36) & (d < 62)
def basis(x, y):
    x, y = (x - 867) / 60, (y - 650) / 60
    return np.stack([np.ones_like(x), x, y, x*x, x*y, y*y, x**3, x*x*y, x*y*y, y**3], -1)
co, *_ = np.linalg.lstsq(basis(xx[ring], yy[ring]), img[ring], rcond=None)
fit = basis(xx, yy) @ co
k = np.clip((36 - d) / 5, 0, 1)[..., None]
img = np.where(k > 0, img * (1 - k) + fit * k, img)
np.save(dbg + '/clean.npy', img)

# 2. cut-out
u8 = np.clip(img, 0, 255).astype(np.uint8)
m = np.full((H, W), cv2.GC_PR_BGD, np.uint8)
poly = lambda p, v: cv2.fillPoly(m, [np.array(p, np.int32)], v)
poly([(420,480),(470,420),(480,300),(530,190),(650,105),(760,130),(810,230),(830,350),(850,430),(830,520),(970,480),(1050,520),(1000,740),(640,790),(430,700)], cv2.GC_PR_FGD)
m[:85] = cv2.GC_BGD; m[:560, :350] = cv2.GC_BGD; m[:440, 900:] = cv2.GC_BGD; m[:500, 1070:] = cv2.GC_BGD
poly([(560,250),(640,180),(740,200),(770,330),(740,440),(780,560),(690,640),(520,640),(450,560),(520,420)], cv2.GC_FGD)
poly([(705,550),(1045,525),(990,735),(660,780)], cv2.GC_FGD)
poly([(105,612),(380,600),(410,640),(415,720),(395,770),(210,815),(95,800)], cv2.GC_FGD)
poly([(0,806),(80,800),(200,835),(700,800),(1010,730),(1151,690),(1151,863),(0,863)], cv2.GC_FGD)
cv2.grabCut(u8, m, None, np.zeros((1,65)), np.zeros((1,65)), 6, cv2.GC_INIT_WITH_MASK)
fg = ((m == 1) | (m == 3)).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(fg)
fg = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
Image.fromarray(fg * 255).save(dbg + '/fg.png')
hairzone = (yy < 600) & (xx > 355) & (xx < 885)
e = lambda a, r: cv2.erode(a, cv2.getStructuringElement(2, (2*r+1, 2*r+1)))
di = lambda a, r: cv2.dilate(a, cv2.getStructuringElement(2, (2*r+1, 2*r+1)))
tri = np.full((H, W), .5)
sure = np.where(hairzone, e(fg, 7), e(fg, 2)); maybe = np.where(hairzone, di(fg, 14), di(fg, 2))
tri[sure == 1] = 1; tri[maybe == 0] = 0
from pymatting import estimate_alpha_cf, estimate_foreground_ml
a = estimate_alpha_cf(img.astype(np.float64) / 255, tri)
f = estimate_foreground_ml(img.astype(np.float64) / 255, a)
a = np.clip((a - .04) / .92, 0, 1)
np.savez(dbg + '/matte.npz', a=a, f=f)
