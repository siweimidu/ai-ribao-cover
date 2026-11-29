import sys, os
from fontTools.ttLib import TTFont
src_dir = r'C:/Users/35238/Documents/deepseek-harness/default-workspace/ai-ribao-cover/assets/font'
for name in ['MiSans-Heavy', 'MiSans-Bold', 'MiSans-Medium', 'Inkfree']:
    src = os.path.join(src_dir, name + '.ttf')
    dst = os.path.join(src_dir, name + '.woff2')
    if not os.path.exists(src):
        print('skip', name); continue
    f = TTFont(src, recalcBBoxes=False, recalcTimestamp=False)
    f.flavor = 'woff2'
    f.save(dst)
    print(name, round(os.path.getsize(src)/1048576, 2), 'MB ->', round(os.path.getsize(dst)/1048576, 2), 'MB')
