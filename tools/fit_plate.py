"""Crop/resize a generated image to a 1080x1920 plate (cover fit, centred; --y 0..1 moves the crop up/down).
  python3 tools/fit_plate.py sets/2d/ex-godown.png [--y 0.5]"""
import sys
from PIL import Image

W, H = 1080, 1920
p = sys.argv[1]
y = float(sys.argv[sys.argv.index('--y') + 1]) if '--y' in sys.argv else 0.5
im = Image.open(p).convert('RGB')
s = max(W / im.width, H / im.height)
im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
x0, y0 = (im.width - W) // 2, round((im.height - H) * y)
im.crop((x0, y0, x0 + W, y0 + H)).save(p)
print(f'{p}: {W}x{H}')
