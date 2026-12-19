"""Turns the potrace SVG path into compact shape JSON (outer contours + holes) for three.js."""
import re, json, sys
svg = open(sys.argv[1]).read()
d = re.search(r' d="([^"]+)"', svg).group(1)
toks = re.findall(r'[MCLZ]|-?\d+(?:\.\d+)?', d)
subs, cur, i, cmd = [], None, 0, None
while i < len(toks):
    t = toks[i]
    if t in 'MCLZ':
        cmd = t; i += 1
        if cmd == 'Z':
            subs.append(cur); cur = None
        continue
    if cmd == 'M':
        if cur: subs.append(cur)
        cur = {'start': (float(toks[i]), float(toks[i+1])), 'segs': []}; i += 2; cmd = 'L'
    elif cmd == 'L':
        cur['segs'].append(('L', float(toks[i]), float(toks[i+1]))); i += 2
    elif cmd == 'C':
        cur['segs'].append(('C',) + tuple(float(x) for x in toks[i:i+6])); i += 6
if cur: subs.append(cur)

def sample(s):
    pts = [s['start']]; p = s['start']
    for seg in s['segs']:
        if seg[0] == 'L': p = (seg[1], seg[2]); pts.append(p)
        else:
            x0, y0 = p; x1, y1, x2, y2, x3, y3 = seg[1:]
            for k in range(1, 9):
                t = k / 8; u = 1 - t
                pts.append((u**3*x0 + 3*u*u*t*x1 + 3*u*t*t*x2 + t**3*x3, u**3*y0 + 3*u*u*t*y1 + 3*u*t*t*y2 + t**3*y3))
            p = (x3, y3)
    return pts
def area(pts):
    return sum(pts[i][0]*pts[i-1][1] - pts[i-1][0]*pts[i][1] for i in range(len(pts))) / 2
def inside(pt, poly):
    x, y = pt; c = False
    for i in range(len(poly)):
        x1, y1 = poly[i]; x2, y2 = poly[i-1]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c
polys = [sample(s) for s in subs]
depth = [sum(inside(polys[i][0], polys[j]) for j in range(len(polys)) if j != i) for i in range(len(polys))]
W, H = 1896, 992
def norm(s):
    # centre on the logo and flip Y so +Y points up; unit = logo height
    f = lambda x, y: (round((x - W/2) / H, 4), round((H/2 - y) / H, 4))
    out = [list(f(*s['start']))]
    for seg in s['segs']:
        if seg[0] == 'L': out.append(['L', *f(seg[1], seg[2])])
        else: out.append(['C', *f(seg[1], seg[2]), *f(seg[3], seg[4]), *f(seg[5], seg[6])])
    return out
shapes = []
for i, s in enumerate(subs):
    if depth[i] % 2 == 0:
        holes = [norm(subs[j]) for j in range(len(subs)) if depth[j] == depth[i] + 1 and inside(polys[j][0], polys[i])]
        shapes.append({'o': norm(s), 'h': holes})
print('contours', len(subs), 'depths', depth, 'areas', [round(area(p)) for p in polys], file=sys.stderr)
json.dump({'aspect': round(W / H, 4), 'shapes': shapes}, open(sys.argv[2], 'w'), separators=(',', ':'))
# preview
from PIL import Image, ImageDraw
im = Image.new('L', (W//2, H//2), 0); dr = ImageDraw.Draw(im)
for i, p in enumerate(polys):
    dr.polygon([(x/2, y/2) for x, y in p], fill=255 if depth[i] % 2 == 0 else 0)
im.save(sys.argv[3])
