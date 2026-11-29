import os
from fontTools.ttLib import TTFont
d = r'C:/Users/35238/Documents/deepseek-harness/default-workspace/ai-ribao-cover/assets/font'
for name in ['MiSans-Bold', 'MiSans-Medium']:
    src = os.path.join(d, name + '.ttf'); dst = os.path.join(d, name + '.woff2')
    if os.path.exists(dst): print('exists', name); continue
    f = TTFont(src, recalcBBoxes=False, recalcTimestamp=False)
    f.flavor = 'woff2'; f.save(dst)
    print(name, round(os.path.getsize(dst)/1048576, 2), 'MB')
