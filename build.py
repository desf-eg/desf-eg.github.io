# -*- coding: utf-8 -*-
"""Rebuild the DESF pages: one head (fonts, share cards, canonical), the new
content bands, and the share button. Run from the repo root."""
import re, os, json, glob
from content import (DESIGN_DETAIL, SERVICES, FAQ, COURSE, PROCESS,
                     PACKAGES, INCLUDED, PAYTERMS)

BASE = "https://desf-eg.github.io"
ROOT = os.path.dirname(os.path.abspath(__file__))

def esc(s):
    return s.replace('"', "&quot;")

THEME_JS = ('<script>try{var q=new URLSearchParams(location.search).get("theme"),t=q||localStorage.getItem("theme");'
            'if(t==="dark")document.documentElement.setAttribute("data-theme","dark");}catch(e){}</script>')

def head(title, desc, url, og, ogalt, ptype="website", preload=None, ld=None, en_title=None):
    h = []
    h.append('<meta charset="utf-8">')
    h.append('<meta name="viewport" content="width=device-width,initial-scale=1">')
    h.append(f'<title>{title}</title>')
    h.append(f'<meta name="description" content="{esc(desc)}">')
    h.append(f'<link rel="canonical" href="{BASE}{url}">')
    h.append(f'<link rel="alternate" hreflang="ar" href="{BASE}{url}">')
    h.append(f'<link rel="alternate" hreflang="x-default" href="{BASE}{url}">')
    h.append(f'<meta property="og:type" content="{ptype}">')
    h.append('<meta property="og:site_name" content="DESF">')
    h.append('<meta property="og:locale" content="ar_EG">')
    h.append('<meta property="og:locale:alternate" content="en_US">')
    h.append(f'<meta property="og:url" content="{BASE}{url}">')
    h.append(f'<meta property="og:title" content="{esc(title)}">')
    h.append(f'<meta property="og:description" content="{esc(desc)}">')
    h.append(f'<meta property="og:image" content="{BASE}{og}">')
    h.append('<meta property="og:image:type" content="image/jpeg">')
    h.append('<meta property="og:image:width" content="1200">')
    h.append('<meta property="og:image:height" content="630">')
    h.append(f'<meta property="og:image:alt" content="{esc(ogalt)}">')
    h.append('<meta name="twitter:card" content="summary_large_image">')
    h.append(f'<meta name="twitter:title" content="{esc(title)}">')
    h.append(f'<meta name="twitter:description" content="{esc(desc)}">')
    h.append(f'<meta name="twitter:image" content="{BASE}{og}">')
    h.append(f'<meta name="twitter:image:alt" content="{esc(ogalt)}">')
    h.append('<meta name="theme-color" content="#F4F2ED">')
    h.append(THEME_JS)
    h.append('<link rel="icon" href="/favicon-32.png" sizes="32x32">')
    h.append('<link rel="icon" href="/favicon.png" sizes="512x512">')
    h.append('<link rel="apple-touch-icon" href="/icons/icon-192.png">')
    h.append('<link rel="preload" href="/assets/fonts/plex-ar-regular.woff2" as="font" type="font/woff2" crossorigin>')
    h.append('<link rel="preload" href="/assets/fonts/plex-ar-semibold.woff2" as="font" type="font/woff2" crossorigin>')
    if preload:
        h.append(f'<link rel="preload" as="image" href="{preload}" fetchpriority="high">')
    h.append('<link rel="stylesheet" href="/assets/v3.css">')
    if ld:
        h.append('<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>')
    return "\n".join(h)

def rewrite(path, head_html):
    """Replace everything from <!doctype> up to </head> with a fresh head."""
    s = open(path, encoding="utf-8").read()
    m = re.search(r'<html[^>]*>', s)
    html_tag = m.group(0)
    html_tag = re.sub(r' data-en-title="[^"]*"', "", html_tag)
    if 'data-en-title' not in html_tag:
        html_tag = html_tag.replace('>', f' data-en-title="{esc(TITLES_EN.get(path, "DESF"))}">', 1)
    rest = s[s.index('</head>') + len('</head>'):]
    out = '<!doctype html>\n' + html_tag + '\n<head>\n' + head_html + '\n</head>' + rest
    open(path, "w", encoding="utf-8").write(out)
    return out

TITLES_EN = {}

# ---------------------------------------------------------------- work pages
def parse_work(slug):
    p = f"work/{slug}/index.html"
    s = open(p, encoding="utf-8").read()
    title = re.search(r"<title>(.*?)</title>", s, re.S).group(1)
    desc = re.search(r'<meta name="description" content="(.*?)">', s, re.S).group(1)
    h1 = re.search(r'<h1[^>]*data-en="(.*?)"[^>]*>(.*?)</h1>', s, re.S)
    name_ar = h1.group(2) if h1 else title
    name_en = h1.group(1) if h1 else ""
    img = re.search(r'<img src="(/images/[^"]+)"', s).group(1)
    return dict(slug=slug, path=p, title=title, desc=desc, name_ar=name_ar, name_en=name_en, img=img)

def tidy(s):
    """Collapse duplicated blocks the earlier in-place builds left behind."""
    out = []
    for ln in s.split("\n"):
        if out and ln.strip() and ln == out[-1]:
            continue
        out.append(ln)
    s = "\n".join(out)
    s = re.sub(r'<picture>\s*(?:<source[^>]*>\s*)+<picture>', '<picture>', s)
    s = re.sub(r'</picture>\s*</picture>', '</picture>', s)
    seen = set()
    for b in re.findall(r'  <section class="band">\n    <div class="shell detail">.*?\n  </section>\n', s, re.S):
        if b in seen:
            s = s.replace(b, "", 1)
        seen.add(b)
    return s


def work_page(d):
    slug = d["slug"]
    detail = DESIGN_DETAIL[slug]
    s = open(d["path"], encoding="utf-8").read()
    base = os.path.basename(d["img"]).rsplit(".", 1)[0]
    # 1. responsive hero image
    if ('/images/w/' + base + '-640.webp') in s:
        old_img = None
    else:
        old_img = re.search(r'<img src="' + re.escape(d["img"]) + r'"[^>]*>', s).group(0)
    if old_img:
        w, h = re.search(r'width="(\d+)" height="(\d+)"', old_img).groups()
    else:
        w = h = "0"
    new_img = (f'<picture>\n'
               f'          <source type="image/webp" srcset="/images/w/{base}-640.webp 640w, /images/w/{base}-1000.webp 1000w" sizes="(max-width:860px) 100vw, 62vw">\n'
               f'          <img src="{d["img"]}" alt="{d["name_ar"]}" width="{w}" height="{h}" fetchpriority="high" decoding="async">\n'
               f'        </picture>')
    if old_img:
        s = s.replace(old_img, new_img)
    # 2. share button under the order CTA
    share = ('        <button type="button" class="share" data-share="' + BASE + '/work/' + slug + '/" '
             'data-share-title="' + esc(d["name_ar"]) + '">'
             '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">'
             '<path d="M12 16V4M12 4 7 9M12 4l5 5"/><path d="M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/></svg>'
             '<span data-en="Share this page">شير الصفحة</span></button>')
    if 'class="share"' not in s:
        s = s.replace("      </aside>", share + "\n      </aside>")
    # 3. detail band before the beats band
    def li(items):
        return "".join(f"<li>{x}</li>" for x in items)
    band = f'''  <section class="band">
    <div class="shell detail">
      <div>
        <h2 class="sec-h" data-en="In the design">اللي في التصميم</h2>
        <p class="body-p" data-en="{esc(detail['en'][0])}">{detail['ar'][0]}</p>
        <p class="body-p" data-en="{esc(detail['en'][1])}">{detail['ar'][1]}</p>
      </div>
      <div>
        <h2 class="sec-h" data-en="At a glance">باختصار</h2>
        <ul class="ticks">{li(detail['list_ar'])}</ul>
        <a class="tlink" href="/contact/?work={slug}" data-en="Ask for something like this">اطلب حاجة زي دي</a>
      </div>
    </div>
  </section>
'''
    # fix the ticks with english
    ticks = "".join(f'<li data-en="{esc(e)}">{a}</li>' for a, e in zip(detail["list_ar"], detail["list_en"]))
    band = re.sub(r'<ul class="ticks">.*?</ul>', f'<ul class="ticks">{ticks}</ul>', band, flags=re.S)
    if 'اللي في التصميم' not in s:
        s = s.replace('  <section class="band band-tight">', band + '  <section class="band band-tight">')
    # 4. CTA to the form, WhatsApp kept as a quiet second line
    m = re.search(r'<a class="btn piece-cta" id="orderLink".*?</a>', s, re.S)
    if m:
        wa = re.search(r'href="(https://wa\.me/[^"]+)"', m.group(0))
        wa_href = wa.group(1) if wa else "https://wa.me/201200819703"
        s = s.replace(m.group(0),
            '<a class="btn piece-cta" href="/contact/?work=' + slug + '" data-en="Order one like this">اطلب تصميم زي ده</a>\n'
            '        <a class="tlink" style="display:inline-block;margin-top:12px" href="' + wa_href + '" target="_blank" rel="noopener" data-en="or on WhatsApp">أو على واتساب</a>')
    s = tidy(s)
    open(d["path"], "w", encoding="utf-8").write(s)
    return d


CLOCK = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">'
         '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg>')

def pkg_card(p):
    cls = "pkg"
    if p.get("feat"): cls += " is-feat"
    if p.get("wide"): cls += " wide"
    badges = ""
    if p.get("badges"):
        badges = '<div class="pkg-badges">' + "".join(
            f'<span class="pkg-badge{" ghost" if b["ghost"] else ""}" data-en="{esc(b["en"])}">{b["ar"]}</span>'
            for b in p["badges"]) + "</div>"
    pre = f'<span class="pre" data-en="{esc(p["from_en"])}">{p["from_ar"]}</span>' if p.get("from_ar") else ""
    was = f'<span class="was-pre" data-en="was">بدل</span> <span class="was">{p["was"]}</span>' if p.get("was") else ""
    unit = (f'<span class="per" data-en="{esc(p["unit_en"])}">{p["unit_ar"]}</span>'
            if p.get("unit_ar") else "")
    ticks = "".join(f'<li data-en="{esc(e)}">{a}</li>' for a, e in zip(p["ar_list"], p["en_list"]))
    pay = (f'<a class="pay" data-pay="{p["pay"]}" hidden data-en="Pay now">ادفع دلوقتي</a>'
           if p.get("pay") else "")
    return f"""      <article class="{cls}">
        {badges}
        <h3 data-en="{esc(p['en'])}">{p['ar']}</h3>
        <p class="pkg-what" data-en="{esc(p['en_what'])}">{p['ar_what']}</p>
        <p class="pkg-price">{pre}<span class="num">{p['price']}</span>{was} <span class="cur" data-en="EGP">ج.م</span>{unit}</p>
        <ul class="ticks">{ticks}</ul>
        <p class="pkg-time">{CLOCK}<span data-en="{esc(p['en_time'])}">{p['ar_time']}</span></p>
        <div class="pkg-act">
          <a class="btn ghost sm" href="/contact/?work={p['key']}" data-en="Order this">اطلب الباقة</a>
          {pay}
        </div>
      </article>"""

def pkg_custom():
    return """      <article class="pkg pkg-custom">
        <div>
          <h3 data-en="Something made to fit">حاجة على مقاسك</h3>
          <p class="pkg-what" data-en="A series of designs, a whole campaign, or ongoing work every month. Tell me what you need and I'll send a price.">سلسلة تصاميم، حملة كاملة، أو شغل مستمر كل شهر. قولي محتاج إيه وأنا أبعتلك السعر.</p>
        </div>
        <a class="btn ghost sm" href="/contact/" data-en="Ask for a price">اطلب عرض سعر</a>
      </article>"""

def facts_strip():
    return """      <div class="facts">
        <span class="fact"><b>250</b><span data-en="EGP and up">ج.م وطالع</span></span>
        <span class="fact"><b data-en="2–3">٢-٣</b><span data-en="days to deliver">أيام للتسليم</span></span>
        <span class="fact"><b data-en="2 revisions">تعديلين</b><span data-en="on every design">على كل تصميم</span></span>
      </div>"""


PROOF = [("msi-gaming-pc", "msi", "تجميعة MSI Gaming PC", "MSI Gaming PC build"),
         ("adidas-hoodie", "hoodie", "هودي Adidas", "Adidas hoodie"),
         ("shawarma-ad", "shawarma", "إعلان شاورما", "Shawarma ad")]

def proof_section():
    figs = []
    for slug, img, ar, en in PROOF:
        figs.append(
            '        <figure class="pitem">\n'
            f'          <a href="/work/{slug}/">\n'
            f'            <img src="/images/w/{img}-640.webp" alt="{ar}" width="640" height="640" loading="lazy" decoding="async">\n'
            f'            <figcaption><span data-en="{esc(en)}">{ar}</span><span class="pgo" aria-hidden="true">&#8599;</span></figcaption>\n'
            '          </a>\n'
            '        </figure>')
    return ('  <section class="band band-tight" id="proof">\n    <div class="shell">\n'
            '      <div class="band-h">\n        <div class="bh-t">\n'
            '          <h2 data-en="From the work">من الشغل</h2>\n'
            '          <p class="band-sub" data-en="A few of the designs the packages above turn into.">شوية من التصاميم اللي الباقات اللي فوق بتطلع زيها.</p>\n'
            '        </div>\n'
            '        <a class="tlink" href="/work/" data-en="See all the work">شوف كل الأعمال</a>\n      </div>\n'
            '      <div class="proof">\n' + "\n".join(figs) + '\n      </div>\n    </div>\n  </section>\n')

def two_ticks(items):
    return "".join(f'<li data-en="{esc(en)}">{ar}</li>' for ar, en in items)

# ---------------------------------------------------------------- sections
def svc_section():
    arts = []
    for ar, en, dar, den, price in SERVICES:
        arts.append(f'''        <article>
          <h3 data-en="{esc(en)}">{ar}</h3>
          <p data-en="{esc(den)}">{dar}</p>
          <span class="svc-tag">{price}</span>
        </article>''')
    return ('  <section class="band" id="services">\n    <div class="shell">\n'
            '      <div class="band-h"><h2 data-en="What I design">بصمم إيه</h2>'
            '<a class="tlink" href="/prices/" data-en="Prices and details">الأسعار والتفاصيل</a></div>\n'
            '      <div class="svc">\n' + "\n".join(arts) + '\n      </div>\n    </div>\n  </section>\n')

def process_section(steps=None, hid="process"):
    steps = steps or PROCESS
    items = []
    for ar, en, dar, den in steps:
        items.append(f'        <li><b data-en="{esc(en)}">{ar}</b><p data-en="{esc(den)}">{dar}</p></li>')
    return ('  <section class="band" id="' + hid + '">\n    <div class="shell two-col">\n'
            '      <div>\n        <h2 class="sec-h" data-en="How the work goes">الشغل بيمشي إزاي</h2>\n'
            '        <ol class="steps">\n' + "\n".join(items) + '\n        </ol>\n      </div>\n'
            '      <div>\n        <h2 class="sec-h" data-en="What I need from you">اللي بتحتاجه منك</h2>\n'
            '        <ul class="ticks">\n'
            '          <li data-en="Photos of the product, at the best quality you have.">صور المنتج بأعلى جودة عندك.</li>\n'
            '          <li data-en="Your logo, if you have one.">اللوجو، لو موجود.</li>\n'
            '          <li data-en="Any text that has to appear: the price, the address, the phone number.">أي نص لازم يظهر: السعر، العنوان، رقم التليفون.</li>\n'
            '          <li data-en="A link to the shop or the page, so I can see how you talk now.">لينك المحل أو الصفحة، عشان أشوف أسلوبك الحالي.</li>\n'
            '        </ul>\n'
            '        <p class="body-p" data-en="Delivery: a post or an ad in 2 to 3 working days, a brand identity in one week.">التسليم: بوست أو إعلان في ٢ لـ ٣ أيام عمل، والهوية البصرية في أسبوع.</p>\n'
            '      </div>\n    </div>\n  </section>\n')

def faq_section():
    items = []
    for q_ar, q_en, a_ar, a_en in FAQ:
        items.append(f'''        <details>
          <summary data-en="{esc(q_en)}">{q_ar}</summary>
          <p data-en="{esc(a_en)}">{a_ar}</p>
        </details>''')
    return ('  <section class="band" id="faq">\n    <div class="shell">\n'
            '      <div class="band-h"><h2 data-en="Questions before you order">أسئلة قبل ما تطلب</h2></div>\n'
            '      <div class="faq">\n' + "\n".join(items) + '\n      </div>\n    </div>\n  </section>\n')

def course_section():
    return ('  <section class="band" id="course">\n    <div class="shell">\n      <div class="course-band">\n        <div>\n'
            f'          <h2 data-en="{esc(COURSE["en_h"])}">{COURSE["ar_h"]}</h2>\n'
            f'          <p data-en="{esc(COURSE["en_p"])}">{COURSE["ar_p"]}</p>\n        </div>\n'
            '        <div class="row-act">\n'
            f'          <a class="btn" href="/course.html" data-en="{esc(COURSE["en_cta"])}">{COURSE["ar_cta"]}</a>\n'
            '        </div>\n      </div>\n    </div>\n  </section>\n')

# ---------------------------------------------------------------- home
def build_home():
    p = "index.html"
    s = open(p, encoding="utf-8").read()
    main_start = s.index('<main id="main">')
    main_end = s.index('</main>') + len('</main>')
    main = '''<main id="main">
  <section class="hero">
    <div class="shell">
      <p class="eyebrow" data-en="Available for new work · product ads and brand identity">متاح لشغل جديد · إعلانات منتجات وهوية بصرية</p>
      <h1 data-en="An ad you read in a second.">إعلان يتقرا في ثانية.</h1>
      <div class="hero-row">
        <div class="hero-copy">
          <p class="lead" data-en="I'm Saif Badawi. I design product ads and brand identities for small shops and brands: one clear idea, no clutter.">أنا سيف بدوي. بصمّم إعلانات منتجات وهوية بصرية لمحلات وبراندات صغيرة، بفكرة واضحة وبدون زحمة.</p>
          <div class="hero-act">
            <a class="btn" href="/contact/" data-en="Send the brief">ابعت الطلب</a>
            <a class="tlink" href="/work/" data-en="See the work">شوف الأعمال</a>
          </div>
        </div>
        <p class="hero-meta" id="heroMeta"></p>
      </div>
    </div>
    <div class="shell shelf-wrap">
      <div class="shelf" id="shelf">
        <figure>
          <a href="/work/msi-gaming-pc/"><img src="/images/w/msi-640.webp" srcset="/images/w/msi-640.webp 640w, /images/w/msi-1000.webp 1000w" sizes="(max-width:700px) 62vw, 26vw" alt="تجميعة MSI Gaming PC" width="1212" height="1298" fetchpriority="high" decoding="async"></a>
          <figcaption><span data-en="MSI Gaming PC build">تجميعة MSI Gaming PC</span><span data-en="Product ads">إعلانات منتجات</span></figcaption>
        </figure>
        <figure>
          <a href="/work/adidas-hoodie/"><img src="/images/w/hoodie-640.webp" srcset="/images/w/hoodie-640.webp 640w, /images/w/hoodie-1000.webp 1000w" sizes="(max-width:700px) 62vw, 26vw" alt="هودي Adidas" width="1214" height="1296" loading="lazy" decoding="async"></a>
          <figcaption><span data-en="Adidas hoodie">هودي Adidas</span><span data-en="Product ads">إعلانات منتجات</span></figcaption>
        </figure>
        <figure>
          <a href="/work/amd-ryzen-earbuds/"><img src="/images/w/earbuds-640.webp" srcset="/images/w/earbuds-640.webp 640w, /images/w/earbuds-1000.webp 1000w" sizes="(max-width:700px) 62vw, 26vw" alt="سماعات AMD Ryzen RZ-09" width="1078" height="1168" loading="lazy" decoding="async"></a>
          <figcaption><span data-en="AMD Ryzen RZ-09 earbuds">سماعات AMD Ryzen RZ-09</span><span data-en="Product ads">إعلانات منتجات</span></figcaption>
        </figure>
      </div>
      <div class="shelf-more"><a class="tlink" href="/work/" id="workCount"></a></div>
    </div>
  </section>

''' + svc_section() + '''
  <section class="band" id="prices">
    <div class="shell">
      <div class="band-h">
        <div class="bh-t">
          <h2 data-en="Prices">الأسعار</h2>
          <p class="band-sub" data-en="Clear packages, everything written before we start.">باقات واضحة، وكل حاجة مكتوبة قبل ما نبدأ.</p>
        </div>
        <a class="tlink" href="/prices/" data-en="All the details">كل التفاصيل</a>
      </div>
      <div class="prices" id="pricesList"></div>
      <p class="pnote" data-en="Posters and print from EGP 350 · 50% up front and the rest on delivery · Vodafone Cash or InstaPay.">بوستر ومطبوعات من 350 ج.م · 50% مقدم والباقي عند التسليم · فودافون كاش أو إنستاباي.</p>
    </div>
  </section>

''' + process_section() + '''
  <section class="band" id="about">
    <div class="shell">
      <div class="band-h"><h2 data-en="About">عنّي</h2></div>
      <div class="about-grid">
        <p class="about-p" data-en="A graphic designer. I like calm work that carries the message clearly: every element in a design has to earn its place.">مصمم جرافيك، بحب التصميم الهادي اللي يوصّل الرسالة بوضوح. كل عنصر في التصميم لازم يكون له سبب.</p>
        <div class="about-side">
          <p data-en="I work on product ads, brand identity and social media design. Files arrive ready to post or print.">بشتغل على إعلانات المنتجات، الهوية البصرية، وتصميم السوشيال ميديا. التسليم ملفات جاهزة للنشر أو للطباعة.</p>
          <a class="tlink" href="/about/" data-en="Read more">اقرا أكتر</a>
        </div>
      </div>
    </div>
  </section>

''' + course_section() + '''
  <section class="band contact" id="contact">
    <div class="shell">
      <h2 class="contact-h" data-en="Got an idea? Let's start.">عندك فكرة؟ خلّينا نبدأ.</h2>
      <div class="contact-act">
        <a class="btn" href="/contact/" data-en="Send the brief in a minute">ابعت الطلب في دقيقة</a>
        <a class="tlink" id="contactWa" href="https://wa.me/201200819703" target="_blank" rel="noopener" data-en="WhatsApp">واتساب</a>
        <a class="tlink" id="contactIg" href="https://instagram.com/so00ofa" target="_blank" rel="noopener" data-en="Instagram">إنستجرام</a>
        <button type="button" class="share" data-share="https://desf-eg.github.io/" data-share-title="DESF | سيف بدوي">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 16V4M12 4 7 9M12 4l5 5"/><path d="M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/></svg>
          <span data-en="Share the site">شير الموقع</span>
        </button>
      </div>
    </div>
  </section>

  <section class="hadith" aria-label="حديث">
    <div class="shell hadith-in">
      <div class="hadith-body" id="hBody">
        <p class="hadith-text" id="hText"></p>
        <span class="hadith-src" id="hSrc"></span>
      </div>
      <button type="button" class="hadith-hint" id="hadithPause" aria-pressed="false" data-en="Tap to pin the hadith">اضغط لتثبيت الحديث</button>
    </div>
  </section>
</main>'''
    s = s[:main_start] + main + s[main_end:]
    s = s.replace('<script src="assets/data.js"></script>', '<script src="/assets/data.js" defer></script>')
    s = s.replace('<script src="assets/data-projects.js"></script>', '<script src="/assets/data-projects.js" defer></script>')
    s = s.replace('<script src="assets/v3.js"></script>', '<script src="/assets/v3.js" defer></script>')
    open(p, "w", encoding="utf-8").write(s)

# ---------------------------------------------------------------- prices / about / contact
def build_prices():
    p = "prices/index.html"
    s = open(p, encoding="utf-8").read()
    main_start = s.index('<main id="main">')
    main_end = s.index('</main>') + len('</main>')
    cards = "\n".join(pkg_card(x) for x in PACKAGES)
    main = f'''<main id="main">
  <section class="phero phero-prices">
    <div class="shell">
      <p class="eyebrow" data-en="Prices, payment and revisions">الأسعار والدفع والتعديلات</p>
      <h1 data-en="Prices">الأسعار</h1>
      <p class="lead" data-en="Clear packages, and everything written down before we start, so nothing comes up halfway.">باقات واضحة، وكل حاجة مكتوبة قبل ما نبدأ، عشان مفيش حاجة تطلع في النص.</p>
{facts_strip()}
    </div>
  </section>
  <section class="band" id="packages">
    <div class="shell">
      <div class="band-h">
        <div class="bh-t">
          <h2 data-en="Packages">الباقات</h2>
          <p class="band-sub" data-en="Pick what fits, or send a note and I'll put a package together.">اختار اللي يناسبك، أو ابعتلي وأنا أظبطلك باقة.</p>
        </div>
      </div>
      <div class="pkgs">
{cards}
{pkg_custom()}
      </div>
    </div>
  </section>
{proof_section()}
  <section class="band band-tight" id="terms">
    <div class="shell two-col">
      <div>
        <h2 class="sec-h" data-en="In every package">في كل باقة</h2>
        <ul class="ticks">{two_ticks(INCLUDED)}</ul>
      </div>
      <div>
        <h2 class="sec-h" data-en="Payment and delivery">الدفع والتسليم</h2>
        <ul class="ticks">{two_ticks(PAYTERMS)}</ul>
      </div>
    </div>
  </section>
{faq_section()}
  <section class="band contact">
    <div class="shell">
      <h2 class="contact-h" data-en="Tell me what you need and I'll confirm the price before anything starts.">قولي محتاج إيه وأنا أأكد السعر قبل ما نبدأ.</h2>
      <div class="contact-act">
        <a class="btn" href="/contact/" data-en="Send the brief">ابعت الطلب</a>
        <a class="tlink" href="/work/" data-en="See the work first">شوف الأعمال الأول</a>
      </div>
    </div>
  </section>
</main>'''
    s = s[:main_start] + main + s[main_end:]
    s = s.replace('<script src="/assets/data.js"></script>', '<script src="/assets/data.js" defer></script>')
    s = s.replace('<script src="/assets/data-projects.js"></script>', '<script src="/assets/data-projects.js" defer></script>')
    s = s.replace('<script src="/assets/v3.js"></script>', '<script src="/assets/v3.js" defer></script>')
    open(p, "w", encoding="utf-8").write(s)

def build_about():
    p = "about/index.html"
    s = open(p, encoding="utf-8").read()
    # replace the short process list with the full one plus what he needs
    start = s.index('        <h2 class="sec-h" data-en="How the work goes">الشغل بيمشي إزاي</h2>')
    end = s.index('      </div>\n    </div>\n  </section>', start)
    items = "\n".join(f'        <li><b data-en="{esc(en)}">{ar}</b><p data-en="{esc(den)}">{dar}</p></li>' for ar, en, dar, den in PROCESS)
    block = ('        <h2 class="sec-h" data-en="How the work goes">الشغل بيمشي إزاي</h2>\n'
             '        <ol class="steps">\n' + items + '\n        </ol>\n')
    s = s[:start] + block + s[end:]
    # what he needs + faq link, replacing the "course" two-col first column
    s = s.replace('<h2 class="sec-h" data-en="The course">الكورس</h2>',
                  '<h2 class="sec-h" data-en="What I need from you">اللي بتحتاجه منك</h2>\n'
                  '        <ul class="ticks">\n'
                  '          <li data-en="Photos of the product, at the best quality you have.">صور المنتج بأعلى جودة عندك.</li>\n'
                  '          <li data-en="Your logo, if you have one.">اللوجو، لو موجود.</li>\n'
                  '          <li data-en="Any text that has to appear: the price, the address, the phone number.">أي نص لازم يظهر: السعر، العنوان، رقم التليفون.</li>\n'
                  '          <li data-en="A link to the shop or the page.">لينك المحل أو الصفحة.</li>\n'
                  '        </ul>\n'
                  '        <h2 class="sec-h" style="margin-top:26px" data-en="The course">الكورس</h2>')
    one = ('<a class="tlink" href="/course.html" data-en="See the episodes">شوف الحلقات</a>'
           ' · <a class="tlink" href="/prices/#faq" data-en="Common questions">أسئلة شائعة</a>')
    s = re.sub(r'<a class="tlink" href="/course\.html"[^>]*>شوف الحلقات</a>'
               r'(?:\s*·\s*<a class="tlink" href="/prices/#faq"[^>]*>أسئلة شائعة</a>)+',
               one, s)
    s = s.replace('class="btn" href="https://wa.me/201200819703" target="_blank" rel="noopener" data-en="Order on WhatsApp"',
                  'class="btn" href="/contact/" data-en="Send the brief"')
    s = s.replace('اطلب تصميم على واتساب</a>', 'ابعت الطلب</a>')
    open(p, "w", encoding="utf-8").write(s)

def build_contact():
    p = "contact/index.html"
    s = open(p, encoding="utf-8").read()
    s = s.replace('<form class="brief" id="briefForm" action="https://api.web3forms.com/submit" method="POST">',
                  '<form class="brief" id="briefForm" method="POST" novalidate>')
    s = re.sub(r'        <!--.*?-->\n', '', s, count=1, flags=re.S)
    s = re.sub(r'        <input type="hidden" name="(access_key|redirect|from_name|subject)"[^>]*>\n', '', s)
    # a quiet direct email line, filled in by JS so the address is not in the HTML
    s = s.replace('        <div class="brief-alt">',
                  '        <p class="brief-note" id="mailLine" hidden style="margin-bottom:18px">'
                  '<a id="mailLink" href="#" class="tlink" data-en="Or email me directly">أو ابعتلي على الإيميل</a></p>\n'
                  '        <div class="brief-alt">')
    s = s.replace('data-en="In a hurry, or just want to ask something?"',
                  'data-en="In a hurry, or just want to ask something?"')
    open(p, "w", encoding="utf-8").write(s)

# ---------------------------------------------------------------- run
def main():
    # 1. heads
    pages = [
        ("index.html", "/", "DESF | سيف بدوي، مصمم جرافيك",
         "سيف بدوي، مصمم جرافيك: إعلانات منتجات، هوية بصرية وسوشيال ميديا. شوف الأعمال والأسعار وابعت طلبك.",
         "/images/og/home.jpg", "DESF · سيف بدوي، مصمم جرافيك", "website", "/images/w/msi-640.webp",
         "DESF | Saif Badawi, graphic designer"),
        ("work/index.html", "/work/", "DESF | الأعمال",
         "كل تصاميم سيف بدوي: إعلانات منتجات وتصاميم رياضية.",
         "/images/og/work.jpg", "DESF · الأعمال", "website", "/images/w/msi-640.webp", "DESF | Work"),
        ("prices/index.html", "/prices/", "DESF | الأسعار",
         "أسعار تصاميم سيف بدوي: بوست، إعلان منتج، هوية بصرية، وباقة ١٢ بوست، وطريقة الدفع والتسليم.",
         "/images/og/prices.jpg", "DESF · الأسعار", "website", None, "DESF | Prices"),
        ("about/index.html", "/about/", "DESF | عنّي",
         "سيف بدوي، مصمم جرافيك: إعلانات منتجات، هوية بصرية وسوشيال ميديا، وطريقة الشغل من الطلب للتسليم.",
         "/images/og/about.jpg", "DESF · عنّي", "website", None, "DESF | About"),
        ("contact/index.html", "/contact/", "DESF | ابدأ مشروعك مع سيف بدوي",
         "ابعت تفاصيل مشروعك لسيف بدوي: نوع التصميم، الميعاد، والميزانية، وهرد عليك على الرقم اللي تكتبه.",
         "/images/og/contact.jpg", "DESF · ابدأ مشروعك", "website", None, "DESF | Contact"),
        ("course.html", "/course.html", "DESF | FROM ZERO TO DESIGNER",
         "كورس DESF من الصفر للمصمم: حلقات قصيرة في أساسيات التصميم.",
         "/images/og/course.jpg", "DESF · FROM ZERO TO DESIGNER", "website", None, "DESF | FROM ZERO TO DESIGNER"),
        ("404.html", "/404.html", "DESF | الصفحة مش موجودة",
         "الصفحة اللي بتدور عليها مش موجودة.",
         "/images/og/home.jpg", "DESF", "website", None, "DESF | Not found"),
        ("contact/thanks/index.html", "/contact/thanks/", "DESF | وصلني طلبك",
         "طلبك وصل لسيف بدوي، وهيرد عليك في أقرب وقت.",
         "/images/og/contact.jpg", "DESF · وصلني طلبك", "website", None, "DESF | Brief received"),
    ]
    for path, url, title, desc, og, ogalt, ptype, preload, en_title in pages:
        TITLES_EN[path] = en_title
    # work pages
    works = sorted(glob.glob("work/*/index.html"))
    for w in works:
        slug = w.split("/")[1]
        d = parse_work(slug)
        TITLES_EN[w] = "DESF | " + d["name_en"]
        ld = {"@context": "https://schema.org", "@type": "CreativeWork", "name": d["name_ar"],
              "creator": {"@type": "Person", "name": "Saif Badawi", "alternateName": "DESF"},
              "url": BASE + "/work/" + slug + "/", "image": BASE + d["img"],
              "genre": "graphic design"}
        rewrite(w, head(d["title"], d["desc"], "/work/" + slug + "/", f"/images/og/{slug}.jpg",
                        d["name_ar"], "article", f"/images/w/{os.path.basename(d['img']).rsplit('.',1)[0]}-640.webp", ld))
        work_page(d)
    for path, url, title, desc, og, ogalt, ptype, preload, en_title in pages:
        ld = None
        if path == "index.html":
            ld = {"@context": "https://schema.org", "@type": "Person", "name": "Saif Badawi", "alternateName": "DESF",
                  "jobTitle": "Graphic Designer", "url": BASE + "/", "sameAs": ["https://instagram.com/so00ofa"],
                  "knowsAbout": ["product advertising design", "brand identity", "social media design"],
                  "makesOffer": [
                      {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Social media post design"}, "price": "250", "priceCurrency": "EGP"},
                      {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Product ad design"}, "price": "400", "priceCurrency": "EGP"},
                      {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Brand identity"}, "price": "1200", "priceCurrency": "EGP"}]}
        rewrite(path, head(title, desc, url, og, ogalt, ptype, preload, ld))
    # 2. bodies
    build_home()
    build_prices()
    build_about()
    build_contact()
    # 3. gallery thumbs at two sizes
    s = open("work/index.html", encoding="utf-8").read()
    def thumb(m):
        name = m.group(1)
        return (f'srcset="/images/w/{name}-640.webp 640w, /images/w/{name}-1000.webp 1000w" '
                f'sizes="(max-width:700px) 46vw, 30vw" src="/images/w/{name}-640.webp"')
    s = re.sub(r'src="/images/thumbs/([a-z0-9-]+)\.webp"', thumb, s)
    open("work/index.html", "w", encoding="utf-8").write(s)
    # 4. the motion layer on every page
    for f in ["index.html", "work/index.html", "prices/index.html", "about/index.html",
              "contact/index.html", "contact/thanks/index.html", "course.html", "404.html"] + works:
        t = open(f, encoding="utf-8").read()
        if "/assets/motion.js" in t:
            continue
        t = t.replace("</body>", '<script src="/assets/motion.js" defer></script>\n</body>')
        open(f, "w", encoding="utf-8").write(t)
    print("built", len(works), "work pages")

if __name__ == "__main__":
    main()
