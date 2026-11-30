"""Erzeugt die App-Symbole (PNG) fuer den Offline-/Installationsmodus."""
import os
from PIL import Image, ImageDraw
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site')
for size in (192, 512):
    im = Image.new('RGB', (size, size), '#1E5F74')
    d = ImageDraw.Draw(im)
    w = max(4, size // 18)
    s = size / 100
    # Haken: Schaft und Bogen
    d.line([(50 * s, 18 * s), (50 * s, 62 * s)], fill='white', width=w)
    d.arc([30 * s, 46 * s, 70 * s, 84 * s], start=0, end=180, fill='white', width=w)
    d.ellipse([46 * s, 12 * s, 56 * s, 22 * s], outline='white', width=max(3, w // 2))
    d.line([(30 * s, 64 * s), (26 * s, 56 * s)], fill='white', width=w)
    im.save(os.path.join(OUT, f'icon-{size}.png'))
print('ok')
