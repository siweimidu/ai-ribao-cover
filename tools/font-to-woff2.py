# -*- coding: utf-8 -*-
"""把 assets/font 下的 MiSans TTF 转成 WOFF2（无损，约一半体积），线上更容易拉全。

用法：python tools/font-to-woff2.py [字体目录]
依赖：pip install fonttools brotli
"""
import os
import sys
from fontTools.ttLib import TTFont

root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
d = sys.argv[1] if len(sys.argv) > 1 else os.path.join(root, 'assets', 'font')

for name in ['MiSans-Heavy', 'MiSans-Bold', 'MiSans-Medium', 'Inkfree']:
    src = os.path.join(d, name + '.ttf')
    dst = os.path.join(d, name + '.woff2')
    if not os.path.exists(src):
        print('skip', name)
        continue
    f = TTFont(src, recalcBBoxes=False, recalcTimestamp=False)
    f.flavor = 'woff2'
    f.save(dst)
    print(name, round(os.path.getsize(src) / 1048576, 2), 'MB ->', round(os.path.getsize(dst) / 1048576, 2), 'MB')
