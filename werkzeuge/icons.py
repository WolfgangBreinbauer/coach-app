"""Erzeugt die App-Symbole (Mond über Horizont). Aufruf: python werkzeuge/icons.py"""
from PIL import Image, ImageDraw
from pathlib import Path

ZIEL = Path(__file__).resolve().parent.parent / "icons"
GRUND, GOLD, GRUEN = (14, 23, 38), (240, 183, 94), (108, 196, 161)

def symbol(groesse, rand=0.0, hintergrund=True):
    s = 4 * groesse
    img = Image.new("RGBA", (s, s), GRUND + (255,) if hintergrund else (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    m = s * (0.5 - rand * 0.5) if rand else s * 0.5
    k = s * (1 - rand)          # nutzbare Fläche
    o = (s - k) / 2
    r = k * 0.24
    cx, cy = o + k * 0.5, o + k * 0.44
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=GOLD)
    sx = cx + r * 0.42
    d.ellipse([sx - r * 0.86, cy - r * 1.02, sx + r * 0.86, cy + r * 0.7], fill=GRUND + (255,) if hintergrund else (0, 0, 0, 0))
    y = o + k * 0.74
    d.rounded_rectangle([o + k * 0.24, y, o + k * 0.76, y + k * 0.045], radius=k * 0.02, fill=GRUEN)
    return img.resize((groesse, groesse), Image.LANCZOS)

ZIEL.mkdir(exist_ok=True)
symbol(192).save(ZIEL / "icon-192.png")
symbol(512).save(ZIEL / "icon-512.png")
symbol(180).convert("RGB").save(ZIEL / "apple-touch-icon.png")
symbol(512, rand=0.2).save(ZIEL / "icon-maskable-512.png")
# Badge (einfarbig weiß auf transparent, für Android)
b = symbol(96, hintergrund=False)
w = Image.new("RGBA", b.size, (255, 255, 255, 0))
w.putalpha(b.getchannel("A"))
Image.composite(Image.new("RGBA", b.size, (255, 255, 255, 255)), w, b.getchannel("A")).save(ZIEL / "badge-96.png")
print("Symbole erzeugt:", sorted(p.name for p in ZIEL.glob("*.png")))
