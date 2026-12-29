"""Draws the KineticCoach icon (white kettlebell on an orange circle) and exports the sizes the watch app needs."""
import os, sys
from PIL import Image, ImageDraw

ROOT = sys.argv[1]  # watch/garmin
S = 1024
ORANGE = (255, 90, 31, 255)
DARK = (204, 60, 10, 255)
WHITE = (255, 255, 255, 255)


def master(circle=True):
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0) if circle else ORANGE)
    d = ImageDraw.Draw(img)
    if circle:
        d.ellipse([0, 0, S - 1, S - 1], fill=ORANGE)
    # Kettlebell: a round body with a thick handle on top.
    cx = S // 2
    body_r = 235
    body_cy = 630
    # Handle: a thick rounded loop above the body, with a big opening.
    hw, thick = 400, 66
    hx0, hy0, hy1 = cx - hw // 2, 165, 560
    d.rounded_rectangle([hx0, hy0, hx0 + hw, hy1], radius=170, fill=WHITE)
    d.rounded_rectangle([hx0 + thick, hy0 + thick, hx0 + hw - thick, hy1 + 60], radius=120, fill=ORANGE)
    d.ellipse([cx - body_r, body_cy - body_r, cx + body_r, body_cy + body_r], fill=WHITE)
    # Flat base so it reads as a kettlebell, not a ball.
    d.rectangle([cx - 150, body_cy + body_r - 45, cx + 150, body_cy + body_r + 5], fill=WHITE)
    # Small orange spark on the body: "coach".
    d.polygon([(cx + 20, body_cy - 130), (cx - 70, body_cy + 20), (cx - 5, body_cy + 20),
               (cx - 30, body_cy + 140), (cx + 75, body_cy - 25), (cx + 10, body_cy - 25)], fill=ORANGE)
    return img


icon = master()
store = master(circle=False)

def save(img, size, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.resize((size, size), Image.LANCZOS).save(path)

# Default launcher icon (60 px) and per-device sizes.
save(icon, 60, f"{ROOT}/resources/drawables/launcher_icon.png")
by_size = {40: ["fenix7", "fenix7s", "fenix7x", "fr255", "fr955"], 65: ["fr965"], 70: ["venu2", "venu3"], 56: ["vivoactive5"]}
xml = '<drawables>\n    <bitmap id="LauncherIcon" filename="launcher_icon.png"/>\n</drawables>\n'
for size, devices in by_size.items():
    for dev in devices:
        folder = f"{ROOT}/resources-{dev}/drawables"
        save(icon, size, f"{folder}/launcher_icon.png")
        open(f"{folder}/drawables.xml", "w").write(xml)

# Store listing icon and a large preview.
save(store, 500, f"{ROOT}/store/icon-500.png")
save(icon, 512, f"{ROOT}/store/icon-preview.png")
print("done")
