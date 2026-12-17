# -*- coding: utf-8 -*-
"""Share cards: 1200x630 JPEGs rendered in Chrome so the Arabic type is real."""
import os, subprocess, glob, re, json
from content import DESIGN_DETAIL

BASE = "https://desf-eg.github.io"
REPO = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(REPO, "images/og")
os.makedirs(OUT, exist_ok=True)
TMP = "/tmp/oghtml"
os.makedirs(TMP, exist_ok=True)

FONT_CSS = """
@font-face{font-family:P;src:url('file://%s/assets/fonts/plex-ar-regular.woff2') format('woff2');font-weight:400}
@font-face{font-family:P;src:url('file://%s/assets/fonts/plex-ar-semibold.woff2') format('woff2');font-weight:600}
""" % (REPO, REPO)

def page(title, sub, img=None, thumbs=None, kicker="DESF"):
    img_html = ""
    if img:
        img_html = f'<div class="art"><img src="file://{REPO}/{img}"></div>'
    thumbs_html = ""
    if thumbs:
        thumbs_html = '<div class="thumbs">' + "".join(
            f'<img src="file://{REPO}/{t}">' for t in thumbs) + "</div>"
    return f"""<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<style>{FONT_CSS}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;background:#0F0E14;color:#F4F2EC;font-family:P;overflow:hidden;display:flex}}
.wrap{{flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:64px 60px 52px;min-width:0}}
.kicker{{display:flex;align-items:center;gap:14px;font-size:20px;letter-spacing:.32em;color:#F4F2EC}}
.dot{{width:14px;height:14px;border-radius:50%;background:#9C7CFF}}
h1{{font-size:{'76px' if len(title) < 30 else '62px'};line-height:1.22;font-weight:600;letter-spacing:0;max-width:15ch}}
p{{font-size:25px;line-height:1.55;color:#A6A3AF;max-width:26ch;font-weight:400}}
.foot{{display:flex;justify-content:space-between;align-items:center;font-size:19px;color:#9A97A5;letter-spacing:.06em}}
.bar{{width:96px;height:4px;background:#8226F4;border-radius:2px}}
.art{{width:44%;flex:none;position:relative;overflow:hidden;background:#17161E}}
.art img{{width:100%;height:100%;object-fit:cover;object-position:center top}}
.art::after{{content:"";position:absolute;inset:0;background:linear-gradient(270deg,rgba(15,14,20,.96) 0%,rgba(15,14,20,0) 42%)}}
.thumbs{{display:flex;gap:12px;margin-top:26px}}
.thumbs img{{width:118px;height:118px;object-fit:cover;border-radius:10px}}
</style></head><body>
<div class="wrap">
  <div>
    <div class="kicker"><span class="dot"></span>{kicker}</div>
    <h1>{title}</h1>
    <p>{sub}</p>
    {thumbs_html}
  </div>
  <div class="foot"><span>desf-eg.github.io</span><span class="bar"></span></div>
</div>
{img_html}
</body></html>"""

CARDS = []
CARDS.append(("home", "إعلان يتقرا في ثانية.", "إعلانات منتجات وهوية بصرية لمحلات وبراندات صغيرة.",
              None, ["images/w/msi-640.webp", "images/w/hoodie-640.webp", "images/w/earbuds-640.webp"]))
CARDS.append(("work", "الأعمال", "١١ تصميم، كل واحد بصفحته وألوانه.",
              "images/w/msi-1000.webp", None))
CARDS.append(("prices", "الأسعار", "من ٢٥٠ ج.م للبوست · باقة ١٢ بوست ١٢٠٠ ج.م · هوية بصرية ١٢٠٠ ج.م.",
              None, ["images/w/hoodie-640.webp", "images/w/vinegar-640.webp", "images/w/earbuds-640.webp"]))
CARDS.append(("about", "ببدأ من الفكرة قبل الشكل.", "سيف بدوي، مصمم جرافيك. التسليم في ٢ لـ ٣ أيام.",
              None, ["images/w/honey-640.webp", "images/w/msi-640.webp", "images/w/shawarma-640.webp"]))
CARDS.append(("contact", "قولي على المشروع.", "فورم قصير، والطلب بيوصل على الإيميل على طول.",
              None, None))
CARDS.append(("course", "DESF · FROM ZERO TO DESIGNER", "حلقات قصيرة في أساسيات التصميم.",
              "images/course/ep01.jpg" if os.path.exists(os.path.join(REPO, "images/course/ep01.jpg")) else None, None))

for slug, d in DESIGN_DETAIL.items():
    p = f"work/{slug}/index.html"
    s = open(os.path.join(REPO, p), encoding="utf-8").read()
    name = re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S).group(1)
    lead = re.search(r'<p class="lead"[^>]*>(.*?)</p>', s, re.S).group(1)
    img = re.search(r'<img src="(/images/[^"]+)"', s).group(1)
    CARDS.append((slug, name, lead, img.lstrip("/"), None))

def shot(name, html):
    hp = os.path.join(TMP, name + ".html")
    open(hp, "w", encoding="utf-8").write(html)
    png = os.path.join(TMP, name + ".png")
    subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu",
                    "--hide-scrollbars", "--force-device-scale-factor=1",
                    "--allow-file-access-from-files", "--window-size=1200,630",
                    f"--screenshot={png}", "file://" + hp],
                   check=True, capture_output=True)
    jpg = os.path.join(OUT, name + ".jpg")
    subprocess.run(["magick", png, "-strip", "-quality", "84", jpg], check=True)
    return os.path.getsize(jpg)

for name, title, sub, img, thumbs in CARDS:
    size = shot(name, page(title, sub, img, thumbs))
    print(name, size)
