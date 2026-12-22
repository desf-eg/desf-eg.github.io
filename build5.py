# -*- coding: utf-8 -*-
"""DESF v5 — card system with motion. Home and prices first."""
import os, re, json, html
from content import PACKAGES, INCLUDED, PAYTERMS, FAQ, PROCESS, DESIGN_DETAIL

BASE = "https://desf-eg.github.io"
def esc(s): return html.escape(str(s), quote=True)

def load_projects():
    s = open("assets/data-projects.js", encoding="utf-8").read()
    body = s[s.index("const PROJECTS"):s.index("];", s.index("const PROJECTS"))]
    out = []
    for e in re.findall(r"\{[^{}]*\}", body):
        def g(k, d=""):
            m = re.search(k + r':\s*"((?:[^"\\]|\\.)*)"', e)
            return m.group(1) if m else d
        def gn(k, d=0):
            m = re.search(k + r':\s*(\d+)', e)
            return int(m.group(1)) if m else d
        pal = re.search(r'palette:\s*\[(.*?)\]', e)
        size = re.search(r'size:\s*\[(\d+),\s*(\d+)\]', e)
        out.append(dict(title=g("title"), title_en=g("title_en"), cat=g("category"), cat_en=g("category_en"),
                        image=g("image"), thumb=g("thumb"), line=g("line"), line_en=g("line_en"),
                        kb=gn("kb"), palette=re.findall(r'"([^"]+)"', pal.group(1)) if pal else [],
                        size=(int(size.group(1)), int(size.group(2))) if size else (1000, 1000)))
    return out

PROJECTS = load_projects()
SLUGS = json.load(open("assets/slugs.json", encoding="utf-8"))
def slug_of(p): return SLUGS.get(p["image"], "")

NAV = [("/work/", "أعمالي", "Work"), ("/prices/", "الأسعار", "Pricing"),
       ("/about/", "عنّي", "About"), ("/course.html", "الكورس", "Course")]

def head(title, desc, path, og="/images/og/home.jpg"):
    return "\n".join([
        '<!doctype html>', '<html lang="ar" dir="rtl">', '<head>',
        '<meta charset="utf-8">', '<meta name="viewport" content="width=device-width,initial-scale=1">',
        f'<title>{esc(title)}</title>', f'<meta name="description" content="{esc(desc)}">',
        f'<link rel="canonical" href="{BASE}{path}">',
        '<meta name="theme-color" content="#F4F2ED">',
        '<link rel="icon" href="/favicon-32.png" sizes="32x32">',
        '<link rel="icon" href="/favicon.png" sizes="512x512">',
        '<link rel="apple-touch-icon" href="/icons/icon-192.png">',
        '<link rel="preload" href="/assets/fonts/plex-ar-regular.woff2" as="font" type="font/woff2" crossorigin>',
        '<link rel="preload" href="/assets/fonts/plex-ar-semibold.woff2" as="font" type="font/woff2" crossorigin>',
        '<meta property="og:type" content="website"><meta property="og:site_name" content="DESF">',
        f'<meta property="og:url" content="{BASE}{path}"><meta property="og:title" content="{esc(title)}">',
        f'<meta property="og:description" content="{esc(desc)}">',
        f'<meta property="og:image" content="{BASE}{og}">',
        '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
        '<meta name="twitter:card" content="summary_large_image">',
        f'<meta name="twitter:title" content="{esc(title)}">',
        f'<meta name="twitter:description" content="{esc(desc)}">',
        f'<meta name="twitter:image" content="{BASE}{og}">',
        '<link rel="manifest" href="/manifest.webmanifest">',
        '<link rel="stylesheet" href="/assets/v5.css">',
        '<script src="/assets/v5.js" defer></script>',
        '</head>'])

def header(active=""):
    links = "".join(f'<a href="{u}" data-en="{en}"' + (' aria-current="page"' if u == active else "") + f'>{ar}</a>'
                    for u, ar, en in NAV)
    return f'''<a class="skip" href="#main">تخطَّ إلى المحتوى</a>
<header class="hd" id="hd"><div class="shell hd-in">
  <a class="brand" href="/">DESF</a>
  <nav class="nav" id="nav">{links}</nav>
  <div class="hd-act">
    <button class="lang" id="langBtn" type="button" aria-label="English">EN</button>
    <a class="btn btn--brand" href="/order/" data-en="Start an order">اطلب تصميم</a>
  </div>
  <button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="nav" data-en="Menu">القائمة</button>
</div></header>'''

def footer():
    links = "".join(f'<a href="{u}" data-en="{en}">{ar}</a>' for u, ar, en in NAV)
    return f'''<footer class="ft"><div class="shell ft-in">
  <span class="brand" style="font-size:.85rem">DESF</span>
  <nav>{links}<a href="/order/" data-en="Order">اطلب تصميم</a></nav>
</div><div class="shell ft-note">© ٢٠٢٦ DESF · <span data-en="Designed and built by Saif Badawi">تصميم وتنفيذ سيف بدوي</span></div></footer>'''

def page(path, title, desc, main, active="", og="/images/og/home.jpg"):
    out = head(title, desc, path, og) + "\n<body>\n" + header(active) + '\n<main id="main">\n' + main + "\n</main>\n" + footer() + "\n</body>\n</html>\n"
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    open(path, "w", encoding="utf-8").write(out)
    return path

ORDERED_PACKAGES = sorted(PACKAGES, key=lambda x: 0 if x.get("feat") else 1)

def wcard(p, i):
    slug = slug_of(p)
    bg = p["palette"][0] if p["palette"] else "#ECE8DF"
    return f'''<a class="card wcard rv" style="--i:{i}" href="/work/{slug}/">
  <span class="wcard-media" style="background:{bg}">
    <img src="{p["thumb"]}" alt="{esc(p["title"])}" width="640" height="640" loading="lazy" decoding="async">
  </span>
  <span class="wcard-body">
    <span><span class="wcard-t" data-en="{esc(p["title_en"])}">{esc(p["title"])}</span><span class="wcard-c" data-en="{esc(p["cat_en"])}">{esc(p["cat"])}</span></span>
    <span class="wcard-go" aria-hidden="true">↗</span>
  </span>
</a>'''

def pcard(p, i):
    pre = '<span data-en="from">من</span> ' if p["from_ar"] else ""
    feat = " is-feat" if p.get("feat") else ""
    tag_ar = p.get("tag_ar") or ("أنسب لمحل بينشر باستمرار" if p.get("feat") else "")
    tag_en = p.get("tag_en") or ("Best for regular posting" if p.get("feat") else "")
    tag = f'<span class="pcard-tag" data-en="{esc(tag_en)}">{esc(tag_ar)}</span>' if tag_ar else ""
    offer = f'<span class="pcard-offer" data-en="{esc(p["offer_en"])}">{esc(p["offer_ar"])}</span>' if p.get("offer_ar") else ""
    ticks = "".join(f'<li data-en="{esc(en)}">{esc(ar)}</li>' for ar, en in zip(p["ar_list"], p["en_list"]))
    unit = f'<span data-en="{esc(p["unit_en"])}">{esc(p["unit_ar"])}</span>' if p["unit_ar"] else ""
    return f'''<article class="card pcard{feat} rv" style="--i:{i}">
  {tag}
  <h3 data-en="{esc(p["en"])}">{esc(p["ar"])}</h3>
  <p class="pcard-price">{pre}<b class="num">{p["price"]}</b> <span data-en="EGP">ج.م</span> {unit}</p>
  {offer}
  <ul class="pcard-ul">{ticks}</ul>
  <a class="btn btn--brand btn--block" href="/order/?pack={p["key"]}" data-en="Order this package">اطلب الباقة</a>
  <span class="pcard-note" data-en="{esc(p["en_time"])}">التسليم: {esc(p["ar_time"])}</span>
</article>'''

def build_home():
    feat = [PROJECTS[0], PROJECTS[3], PROJECTS[4], PROJECTS[9], PROJECTS[1], PROJECTS[7]]
    work_cards = "".join(wcard(p, i) for i, p in enumerate(feat))
    price_cards = "".join(pcard(p, i) for i, p in enumerate(ORDERED_PACKAGES))
    steps = "".join(f'''<article class="card scard rv" style="--i:{i}">
  <b class="num">{i+1:02d}</b>
  <h3 data-en="{esc(en)}">{esc(ar)}</h3>
  <p data-en="{esc(den)}">{esc(dar)}</p>
</article>''' for i, (ar, en, dar, den) in enumerate(PROCESS))
    main = f'''<section class="shell hero">
  <div class="hero-top rv"><span class="pill"><i></i><span data-en="Available for work">متاح لشغل جديد</span></span></div>
  <h1 class="rv" style="--i:1" data-en="An ad that reads in a second.">إعلان يتقرا في ثانية.</h1>
  <p class="hero-lead rv" style="--i:2" data-en="I am Saif Badawi. I design product ads and brand identities for small shops and young brands: one clear idea, no clutter, files ready to post.">أنا سيف بدوي. بصمّم إعلانات منتجات وهوية بصرية لمحلات وبراندات صغيرة: فكرة واضحة، بدون زحمة، وملفات جاهزة للنشر.</p>
  <div class="hero-act rv" style="--i:3">
    <a class="btn btn--brand" href="/order/" data-en="Order a design">اطلب تصميم</a>
    <a class="btn btn--ghost" href="/work/" data-en="See the work">شوف الأعمال</a>
  </div>
  <div class="hero-note rv" style="--i:4">
    <span data-en="Delivery in two days">التسليم يومين</span>
    <span data-en="Two revisions on every design">تعديلين على كل تصميم</span>
    <span data-en="Prices from 250 EGP">الأسعار من ٢٥٠ ج.م</span>
  </div>
</section>

<section class="shell sec">
  <div class="sec-hd rv">
    <div><h2 data-en="Work">الأعمال</h2><p data-en="Six of the designs. Every one has its own page.">ستة من التصاميم. كل واحد بصفحته.</p></div>
    <a class="sec-more" href="/work/" data-en="All the work">كل الأعمال <span aria-hidden="true">←</span></a>
  </div>
  <div class="grid grid--work">{work_cards}</div>
</section>

<section class="shell sec">
  <div class="sec-hd rv">
    <div><h2 data-en="Prices">الأسعار</h2><p data-en="Clear packages. Pick one and order it in a minute.">باقات واضحة. اختار باقة واطلبها في دقيقة.</p></div>
    <a class="sec-more" href="/prices/" data-en="All the details">كل التفاصيل <span aria-hidden="true">←</span></a>
  </div>
  <div class="grid grid--price">{price_cards}</div>
</section>

<section class="shell sec">
  <div class="sec-hd rv">
    <div><h2 data-en="How it goes">الشغل بيمشي إزاي</h2><p data-en="From your first message to the files in your hand.">من أول رسالة لحد الملفات في إيدك.</p></div>
  </div>
  <div class="grid grid--steps">{steps}</div>
</section>

<section class="shell sec">
  <div class="sec-hd rv"><div><h2 data-en="About">عنّي</h2></div></div>
  <div class="about">
    <div class="rv">
      <p data-en="A graphic designer. I like design that is quiet and gets the message across; every element has a reason to be there.">مصمم جرافيك، بحب التصميم الهادي اللي يوصّل الرسالة بوضوح. كل عنصر في التصميم لازم يكون له سبب.</p>
      <p data-en="I work on product ads, brand identity and social media design. What you get at the end is files ready to post or to print.">بشتغل على إعلانات المنتجات، الهوية البصرية، وتصميم السوشيال ميديا. التسليم ملفات جاهزة للنشر أو للطباعة.</p>
    </div>
    <ul class="about-side rv" style="--i:1">
      <li><span data-en="Delivery">التسليم</span><b data-en="Two days">يومين</b></li>
      <li><span data-en="Revisions">التعديلات</span><b data-en="Two per design">تعديلين لكل تصميم</b></li>
      <li><span data-en="Payment">الدفع</span><b data-en="50% up front">٥٠٪ مقدم</b></li>
      <li><span data-en="Where">المكان</span><b data-en="Egypt">مصر</b></li>
    </ul>
  </div>
</section>

<section class="shell"><div class="closing rv">
  <h2 data-en="Have an idea? Send the order and I reply within a day.">عندك فكرة؟ ابعت الطلب، وأنا برد عليك في يوم.</h2>
  <p data-en="Name, phone, address and what you need. It comes straight to my inbox.">الاسم والتليفون والعنوان واللي محتاجه. الطلب بيوصلني على الإيميل على طول.</p>
  <div class="closing-act">
    <a class="btn btn--brand" href="/order/" data-en="Order a design">اطلب تصميم</a>
    <a class="btn btn--ghost" href="/prices/" data-en="See the prices">شوف الأسعار</a>
  </div>
</div></section>'''
    return page("index.html", "DESF · سيف بدوي — مصمم جرافيك",
                "إعلانات منتجات وهوية بصرية لمحلات وبراندات صغيرة. تصميم يتقرا في ثانية، وتسليم في يومين.", main)

def build_prices():
    cards = "".join(pcard(p, i) for i, p in enumerate(ORDERED_PACKAGES))
    inc = "".join(f'<li data-en="{esc(en)}">{esc(ar)}</li>' for ar, en in INCLUDED)
    pay = "".join(f'<li data-en="{esc(en)}">{esc(ar)}</li>' for ar, en in PAYTERMS)
    faq = "".join(f'''<details class="rv" style="--i:{i}"><summary data-en="{esc(qen)}">{esc(qar)}</summary>
<p data-en="{esc(aen)}">{esc(aar)}</p></details>''' for i, (qar, qen, aar, aen) in enumerate(FAQ))
    main = f'''<section class="shell ph">
  <p class="crumb"><a href="/" data-en="Home">الرئيسية</a><span aria-hidden="true">/</span><span data-en="Prices">الأسعار</span></p>
  <h1 class="rv" data-en="Prices">الأسعار</h1>
  <p class="lead rv" style="--i:1" data-en="Clear packages, and everything written down before we start. Pick one and order it in a minute.">باقات واضحة، وكل حاجة مكتوبة قبل ما نبدأ. اختار باقة واطلبها في دقيقة.</p>
</section>
<section class="shell sec" style="padding-top:clamp(1rem,2vw,1.6rem)">
  <div class="grid grid--price">{cards}</div>
</section>
<section class="shell sec">
  <div class="sec-hd rv"><div><h2 data-en="In every package">في كل باقة</h2><p data-en="The same terms whatever you pick.">نفس الشروط في أي باقة تختارها.</p></div></div>
  <div class="about">
    <ul class="card scard rv" style="padding:1.2rem 1.3rem">{inc}</ul>
    <ul class="card scard rv" style="--i:1;padding:1.2rem 1.3rem">{pay}</ul>
  </div>
</section>
<section class="shell sec">
  <div class="sec-hd rv"><div><h2 data-en="Questions">أسئلة</h2><p data-en="The ones that come up most.">اللي بيتسأل أكتر.</p></div></div>
  <div class="faq">{faq}</div>
</section>
<section class="shell"><div class="closing rv">
  <h2 data-en="Pick a package and send the order.">اختار الباقة وابعت الطلب.</h2>
  <p data-en="It reaches my inbox with everything I need to start.">بيوصلني على الإيميل وفيه كل اللي أحتاجه عشان أبدأ.</p>
  <div class="closing-act"><a class="btn btn--brand" href="/order/" data-en="Order a design">اطلب تصميم</a></div>
</div></section>'''
    return page("prices/index.html", "الأسعار · DESF",
                "أسعار التصميم: بوست ٢٥٠، إعلان منتج ٤٠٠، باقة ١٢ بوست ١٢٠٠، هوية بصرية ١٢٠٠، بوستر من ٣٥٠. التسليم يومين.",
                main, active="/prices/")

if __name__ == "__main__":
    build_home()
    build_prices()
    print("v5 built")
