# 自動浮出效果：把每張辨識圖去背、拆成幾個圖層，輸出到 v2/fx/<名稱>/
# 用法：py -3.11 tools/build_fx.py   （在 v2 資料夾執行；辨識圖在 targets/）
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC, OUT, MAXW, NL = 'targets', 'fx', 800, 5
PAPER = (243, 242, 237)
names = sys.argv[1:] or sorted(f[:-4] for f in os.listdir(SRC) if f.endswith('.jpg'))
for k in names:
    im = Image.open(f'{SRC}/{k}.jpg').convert('RGB'); im.thumbnail((MAXW, MAXW), Image.LANCZOS)
    a = np.asarray(im).astype(np.int16); H, W = a.shape[:2]
    mx, mn = a.max(2), a.min(2); sat = (mx - mn) / np.maximum(mx, 1)
    passable = (sat < 0.16) & (mx > 150)                       # 紙色、細灰線、淡色格
    lab, n = nd.label(passable)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    big = [i for i in range(1, n + 1)]
    sizes = nd.sum(passable, lab, range(1, n + 1))
    for i, s in zip(range(1, n + 1), sizes):                  # 很大的封閉淡色區（例如空白板面）也算背景
        if i not in edge and s > 0.08 * W * H: bg |= lab == i
    fg = ~bg
    fg = nd.binary_opening(fg, iterations=1)
    fl, fn = nd.label(fg)
    if fn == 0: print(k, 'no fg'); continue
    area = nd.sum(fg, fl, range(1, fn + 1)); order = np.argsort(-area)
    keep = [int(order[i]) + 1 for i in range(min(NL, fn)) if area[order[i]] > 0.004 * W * H]
    rest = fg & ~np.isin(fl, keep)
    rest_l, _ = nd.label(rest); rs = nd.sum(rest, rest_l, range(1, rest_l.max() + 1)) if rest_l.max() else []
    rest = np.isin(rest_l, [i + 1 for i, s in enumerate(rs) if s > 0.0008 * W * H])   # 丟掉雜點和小字
    os.makedirs(f'{OUT}/{k}', exist_ok=True)
    cov = a.copy(); cm = nd.binary_dilation(fg, iterations=3); cov[cm] = PAPER
    Image.fromarray(cov.astype(np.uint8)).save(f'{OUT}/{k}/cover.jpg', quality=82)
    layers = []
    masks = [(fl == i, 1 + r) for r, i in enumerate(keep)] + ([(rest, 0)] if rest.any() else [])
    for j, (m, rank) in enumerate(masks):
        ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        mm = nd.binary_dilation(m, iterations=1)[y0:y1, x0:x1]
        rgba = np.dstack([a[y0:y1, x0:x1].astype(np.uint8), (mm * 255).astype(np.uint8)])
        Image.fromarray(rgba, 'RGBA').save(f'{OUT}/{k}/L{j}.png', optimize=True)
        layers.append({'f': f'L{j}.png', 'x': int(x0), 'y': int(y0), 'w': int(x1 - x0), 'h': int(y1 - y0), 'r': rank, 'a': float(m.sum() / (W * H))})
    json.dump({'W': W, 'H': H, 'layers': layers}, open(f'{OUT}/{k}/fx.json', 'w'))
    print(k, W, H, len(layers), [round(l['a'], 3) for l in layers])
