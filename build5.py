# -*- coding: utf-8 -*-
"""DESF v5 — card system with motion. Home and prices first."""
import os, re, json, html
from content import PACKAGES, INCLUDED, PAYTERMS, FAQ, PROCESS, DESIGN_DETAIL, SERVICES, ORDER_STEPS

BASE = "https://desf-eg.github.io"
MAIL = "seifbadawy58@gmail.com"
PHONE_DISPLAY = "+20 120 081 9703"
PHONE_TEL = "+201200819703"
CITY_AR, CITY_EN = "الإسماعيلية، مصر", "Ismailia, Egypt"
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
                        image=g("image"), thumb=g("thumb"), line=g("line"), line_en=g("line_en"), fmt=g("fmt", "JPG"),
                        kb=gn("kb"), palette=re.findall(r'"([^"]+)"', pal.group(1)) if pal else [],
                        size=(int(size.group(1)), int(size.group(2))) if size else (1000, 1000)))
    return out

PROJECTS = load_projects()
SLUGS = json.load(open("assets/slugs.json", encoding="utf-8"))
def slug_of(p): return SLUGS.get(p["image"], "")

NAV = [("/work/", "أعمالي", "Work"), ("/prices/", "الأسعار", "Pricing"),
       ("/about/", "عنّي", "About"), ("/course.html", "الكورس", "Course")]

def canon(path):
    """Absolute, slash-joined URL for a built page path."""
    p = "/" + path.lstrip("/")
    if p.endswith("/index.html"):
        p = p[: -len("index.html")]
    return BASE + p


def head(title, desc, path, og="/images/og/home.jpg"):
    url = canon(path)
    return "\n".join([
        '<!doctype html>', '<html lang="ar" dir="rtl">', '<head>',
        '<meta charset="utf-8">', '<meta name="viewport" content="width=device-width,initial-scale=1">',
        f'<title>{esc(title)}</title>', f'<meta name="description" content="{esc(desc)}">',
        f'<link rel="canonical" href="{url}">',
        '<meta name="theme-color" content="#F4F2ED">',
        '<link rel="icon" href="/favicon-32.png" sizes="32x32">',
        '<link rel="icon" href="/favicon.png" sizes="512x512">',
        '<link rel="apple-touch-icon" href="/icons/icon-192.png">',
        '<link rel="preload" href="/assets/fonts/plex-ar-regular.woff2" as="font" type="font/woff2" crossorigin>',
        '<link rel="preload" href="/assets/fonts/plex-ar-semibold.woff2" as="font" type="font/woff2" crossorigin>',
        '<meta property="og:type" content="website"><meta property="og:site_name" content="DESF">',
        f'<meta property="og:url" content="{url}"><meta property="og:title" content="{esc(title)}">',
        f'<meta property="og:description" content="{esc(desc)}">',
        f'<meta property="og:image" content="{BASE}{og}">',
        '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
        '<meta name="twitter:card" content="summary_large_image">',
        f'<meta name="twitter:title" content="{esc(title)}">',
        f'<meta name="twitter:description" content="{esc(desc)}">',
        f'<meta name="twitter:image" content="{BASE}{og}">',
        '<link rel="manifest" href="/manifest.webmanifest">',
        '<script>try{var t=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",t);if(sessionStorage.getItem("splash")==="1")document.documentElement.setAttribute("data-splash","skip")}catch(e){}</script>',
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
    <button class="icon-btn" id="themeBtn" type="button" aria-pressed="false" aria-label="الوضع الليلي" title="الوضع الليلي" data-en-title="Dark mode">
      <svg class="i-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>
      <svg class="i-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>
    </button>
    <button class="lang" id="langBtn" type="button" aria-label="English">EN</button>
    <a class="btn btn--brand hd-cta" href="/order/" data-en="Start an order">اطلب تصميم</a>
    <button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="nav" data-en="Menu">القائمة</button>
  </div>
</div></header>
<div class="mob-cta"><a class="btn btn--brand" href="/order/" data-en="Start an order">اطلب تصميم</a></div>'''

def footer():
    links = "".join(f'<a href="{u}" data-en="{en}">{ar}</a>' for u, ar, en in NAV)
    return f'''<footer class="ft"><div class="shell ft-in">
  <span class="brand" style="font-size:.85rem">DESF</span>
  <nav>{links}<a href="/order/" data-en="Order">اطلب تصميم</a></nav>
</div>
<div class="shell ft-contact">
  <a href="mailto:{MAIL}">{MAIL}</a>
  <a href="tel:{PHONE_TEL}" dir="ltr">{PHONE_DISPLAY}</a>
  <span data-en="{CITY_EN}">{CITY_AR}</span>
</div>
<div class="shell ft-legal"><a href="/terms/" data-en="Terms">الشروط والأحكام</a><a href="/refund/" data-en="Refund and cancellation">الاسترجاع والإلغاء</a><a href="/status/" data-en="Order status">حالة الطلب</a></div>
<div class="shell ft-note">© ٢٠٢٦ DESF · <span data-en="Designed and built by Saif Badawi">تصميم وتنفيذ سيف بدوي</span></div></footer>'''

SPLASH = '''<div class="splash" id="splash" aria-hidden="true"><div class="splash-in">
  <div class="splash-logo"><span class="sl" style="--i:0">D</span><span class="sl" style="--i:1">E</span><span class="sl" style="--i:2">S</span><span class="sl" style="--i:3">F</span></div>
  <div class="splash-bar"><i></i></div>
</div></div>'''

def page(path, title, desc, main, active="", og="/images/og/home.jpg"):
    out = head(title, desc, path, og) + "\n<body>\n" + SPLASH + "\n" + header(active) + '\n<main id="main">\n' + main + "\n</main>\n" + footer() + "\n</body>\n</html>\n"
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


def custom_card():
    return '''<a class="card custom-card rv" href="/order/?custom=1">
  <h3 data-en="None of the packages?">مش عايز حاجة من الباقات؟</h3>
  <p data-en="Write what you have in mind in your own words, and it reaches me with the order.">اكتب اللي في دماغك بكلامك انت، ويوصلني مع الطلب.</p>
  <span class="btn btn--ghost" data-en="Write it">اكتبه</span>
</a>'''

def build_home():
    FEAT = ["msi-gaming-pc", "adidas-hoodie", "amd-ryzen-earbuds", "big-chips-ad", "apple-cider-vinegar", "clover-honey"]
    by_slug = {slug_of(p): p for p in PROJECTS}
    feat = [by_slug[x] for x in FEAT if x in by_slug]
    work_cards = "".join(wcard(p, i) for i, p in enumerate(feat))
    price_cards = "".join(pcard(p, i) for i, p in enumerate(ORDERED_PACKAGES))
    after = ORDER_STEPS
    steps = "".join(f'''<article class="card scard rv" style="--i:{i}">
  <b class="num">{i+1:02d}</b>
  <h3 data-en="{esc(en)}">{esc(ar)}</h3>
  <p data-en="{esc(den)}">{esc(dar)}</p>
</article>''' for i, (ar, en, dar, den) in enumerate(after))
    hm_back = PROJECTS[3]["thumb"]; hm_front = PROJECTS[0]["thumb"]
    main = f'''<section class="shell hero">
  <div class="hero-copy">
  <div class="hero-top rv"><span class="pill"><i></i><span data-en="Available for work">متاح لشغل جديد</span></span></div>
  <h1 class="rv" style="--i:1" data-en="An ad that reads in a second.">إعلان يتقرا في ثانية.</h1>
  <p class="hero-lead rv" style="--i:2" data-en="I am Saif Badawi. I design product ads and brand identities for small shops and young brands: one clear idea, no clutter, files ready to post.">أنا سيف بدوي. بصمّم إعلانات منتجات وهوية بصرية لمحلات وبراندات صغيرة: فكرة واضحة، بدون زحمة، وملفات جاهزة للنشر.</p>
  <div class="hero-act rv" style="--i:3">
    <a class="btn btn--brand" href="/order/" data-en="Order a design">اطلب تصميم</a>
    <a class="btn btn--ghost" href="/work/" data-en="See the work">شوف الأعمال</a>
  </div>
  <div class="hero-note rv" style="--i:4">
    <span data-en="Product ads and brand identity">إعلانات منتجات وهوية بصرية</span>
    <span data-en="Prices from 250 EGP">من 250 ج.م</span>
    <span data-en="Delivery in two days">تسليم يومين</span>
    <span data-en="I reply within a day">رد في يوم</span>
  </div>
  </div>
  <div class="hero-media rv" style="--i:2" aria-hidden="true">
    <img class="hm-back" src="{hm_back}" alt="" loading="eager">
    <img class="hm-front" src="{hm_front}" alt="" loading="eager">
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
  <div class="grid grid--price">{price_cards}{custom_card()}</div>
</section>

<section class="shell sec">
  <div class="sec-hd rv">
    <div><h2 data-en="After you order">بعد ما تبعت الطلب</h2><p data-en="Three steps, and you know the price and the date before anything starts.">تلات خطوات، وبتعرف السعر والمعاد قبل ما أي شغل يبدأ.</p></div>
  </div>
  <div class="grid grid--work">{steps}</div>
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
  <div class="grid grid--price">{cards}{custom_card()}</div>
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


def build_order():
    opts = "".join(f'<option value="{esc(p["ar"])}">{esc(p["ar"])} — {p["price"]} ج.م</option>' for p in ORDERED_PACKAGES)
    works = {slug_of(p): p["title"] for p in PROJECTS}
    main = f"""<section class="shell ph">
  <p class="crumb"><a href="/" data-en="Home">الرئيسية</a><span aria-hidden="true">/</span><span data-en="Order">اطلب تصميم</span></p>
  <h1 class="rv" data-en="Start an order">اطلب تصميم</h1>
  <p class="lead rv" style="--i:1" data-en="Write it here and it comes to my inbox. I reply within a day, confirm the price and the date, and nothing starts before that.">اكتب الطلب هنا ويوصلني على الإيميل. برد عليك في يوم، وأأكد السعر والميعاد قبل ما أي شغل يبدأ.</p>
</section>
<section class="shell order">
  <form class="card oform rv" id="orderForm" novalidate>
    <div class="brief-lead" id="briefLead">
      <h2 data-en="None of the packages? Write what you have in mind.">مش عايز حاجة من الباقات؟ اكتب اللي في دماغك.</h2>
      <p data-en="Write it in your own words in the field below and pick Not sure yet for the package. It reaches me exactly as you wrote it.">اكتب اللي في دماغك في خانة المطلوب تحت، بكلامك انت، واختار «مش متأكد» في الباقة. الطلب بيوصلني زي ما كتبته بالظبط.</p>
      <a class="btn btn--ghost" href="#f-details" data-en="Go to the field">روح للخانة</a>
    </div>
    <div class="form-grid">
      <div class="field"><label for="f-name" data-en="Your name">الاسم</label><input id="f-name" name="name" type="text" autocomplete="name" required data-en-ph="Saif Badawi" placeholder="سيف بدوي"></div>
      <div class="field"><label for="f-phone" data-en="Phone">التليفون</label><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required data-en-ph="01xxxxxxxxx" placeholder="01xxxxxxxxx"></div>
      <div class="field"><label for="f-email" data-en="Email">الإيميل</label><input id="f-email" name="email" type="email" autocomplete="email" data-en-ph="name@mail.com" placeholder="name@mail.com"></div>
      <div class="field"><label for="f-city" data-en="City or town">المدينة</label><input id="f-city" name="city" type="text" required data-en-ph="Ismailia" placeholder="الإسماعيلية"></div>
      <div class="field field--wide"><label for="f-address" data-en="Address">العنوان</label><input id="f-address" name="address" type="text" autocomplete="street-address" required data-en-ph="District, street, building" placeholder="الحي، الشارع، رقم العمارة"></div>
      <div class="field"><label for="f-pack" data-en="Package">الباقة</label><select id="f-pack" name="pack" required><option value="" selected disabled data-en="Choose one">اختار</option>{opts}<option value="مش متأكد" data-en="Not sure yet">مش متأكد</option></select></div>
      <div class="field"><label for="f-due" data-en="Needed by">محتاجه امتى</label><select id="f-due" name="due" required><option value="" selected disabled data-en="Choose one">اختار</option><option value="في أقرب وقت" data-en="As soon as possible">في أقرب وقت</option><option value="خلال أسبوع" data-en="Within a week">خلال أسبوع</option><option value="خلال أسبوعين" data-en="Within two weeks">خلال أسبوعين</option><option value="مش مستعجل" data-en="No rush">مش مستعجل</option></select></div>
      <div class="field field--wide"><label for="f-details" data-en="What do you need? Write it in your own words">المطلوب — اكتب اللي في دماغك</label><textarea id="f-details" name="details" rows="6" required data-en-ph="The product or the shop, who it is aimed at, what you have in mind, and what photos or logo you already have." placeholder="المنتج أو المحل، بيستهدف مين، اللي في دماغك، وفيه إيه صور أو لوجو عندك."></textarea></div>
      <div class="field field--wide"><label for="f-ref" data-en="Reference link (optional)">لينك مرجع (اختياري)</label><input id="f-ref" name="ref" type="text" inputmode="url" data-en-ph="A picture or a post you saw and liked" placeholder="لينك صورة أو بوست شوفته وعجبك"><p class="hint" data-en="Have a picture on your phone? This page cannot upload files. When you press send, your mail app opens - attach the picture to that email before you send it.">عندك صورة مرجع على تليفونك؟ الصفحة دي مش بترفع ملفات. لما تدوس «ابعت الطلب» هيفتح برنامج الإيميل عندك — ارفق الصورة في الإيميل قبل ما تبعته.</p></div>
      <div class="field field--wide"><label for="f-budget" data-en="Budget (optional)">الميزانية (اختياري)</label><input id="f-budget" name="budget" type="text" data-en-ph="Anything you have in mind" placeholder="لو عندك رقم في دماغك"></div>
      <div class="form-foot">
        <button class="btn btn--brand" type="submit" data-en="Send the order">ابعت الطلب</button>
        <span class="form-note" data-en="Opens your mail app with the order ready to send. No account needed.">بيفتح برنامج الإيميل عندك والطلب جاهز للإرسال. من غير أي حساب.</span>
      </div>
    </div>
    <p class="form-msg" id="orderMsg" hidden></p>
  </form>
  <aside class="side-note card rv" style="--i:1">
    <h2 data-en="What happens after you send">بيحصل إيه بعد ما تبعت</h2>
    <ul class="side-list">
      <li><b class="num">01</b><span data-en="I read the order and reply within a day on the number or the email you left.">بقرا الطلب وبرد عليك في يوم على الرقم أو الإيميل اللي كتبته.</span></li>
      <li><b class="num">02</b><span data-en="We fix the price and the date, and the work starts after 50% up front.">بنأكد السعر والميعاد، والشغل بيبدأ بعد ٥٠٪ مقدم.</span></li>
      <li><b class="num">03</b><span data-en="First draft, then two rounds of revisions inside the same idea.">أول تصور، وبعده تعديلين جوه نفس الفكرة.</span></li>
      <li><b class="num">04</b><span data-en="Files ready to post or to print, two days after I have your photos and logo.">ملفات جاهزة للنشر أو للطباعة، يومين بعد ما توصلني الصور واللوجو.</span></li>
    </ul>
    <p class="margin-note" style="margin-top:1.1rem" data-en="Payment by Vodafone Cash or InstaPay. Nothing is paid on this page.">الدفع فودافون كاش أو إنستاباي. مفيش أي دفع على الصفحة دي.</p>
    <div class="side-contact">
      <p data-en="Or reach me directly">أو كلّمني على طول</p>
      <a href="mailto:{MAIL}">{MAIL}</a>
      <a href="tel:{PHONE_TEL}" dir="ltr">{PHONE_DISPLAY}</a>
      <span data-en="{CITY_EN}">{CITY_AR}</span>
    </div>
  </aside>
</section>
<script>window.DESF_WORK={json.dumps(works, ensure_ascii=False)};</script>"""
    return page("order/index.html", "اطلب تصميم · DESF",
                "اطلب تصميم من سيف بدوي: الاسم، التليفون، العنوان، الباقة، والتفاصيل. الطلب بيوصل على الإيميل والرد في يوم.",
                main, active="/order/")



def closing():
    return '''<section class="shell"><div class="closing rv">
  <h2 data-en="Have an idea? Send the order and I reply within a day.">عندك فكرة؟ ابعت الطلب، وأنا برد عليك في يوم.</h2>
  <p data-en="Name, phone, address and what you need. It comes straight to my inbox.">الاسم والتليفون والعنوان واللي محتاجه. الطلب بيوصلني على الإيميل على طول.</p>
  <div class="closing-act">
    <a class="btn btn--brand" href="/order/" data-en="Order a design">اطلب تصميم</a>
    <a class="btn btn--ghost" href="/prices/" data-en="See the prices">شوف الأسعار</a>
  </div>
</div></section>'''

def build_work():
    cards = "".join(wcard(p, i) for i, p in enumerate(PROJECTS))
    main = f'''<section class="shell ph">
  <p class="crumb"><a href="/" data-en="Home">الرئيسية</a><span aria-hidden="true">/</span><span data-en="Work">أعمالي</span></p>
  <h1 class="rv" data-en="Work">الأعمال</h1>
  <p class="lead rv" style="--i:1" data-en="Ten designs, each with its own page: what the design does and why every element is there.">عشرة تصميمات، وكل واحد بصفحته: التصميم بيعمل إيه وليه كل عنصر موجود.</p>
</section>
<section class="shell sec" style="padding-top:clamp(1rem,2vw,1.6rem)">
  <div class="grid grid--work">{cards}</div>
</section>
{closing()}'''
    return page("work/index.html", "الأعمال · DESF",
                "تصاميم سيف بدوي: إعلانات منتجات، هوية بصرية، وتصاميم رياضية، كل تصميم بصفحته.",
                main, active="/work/")

def build_piece(p, i):
    slug = slug_of(p)
    detail = DESIGN_DETAIL.get(slug)
    if not detail:
        return None
    base = os.path.basename(p["image"]).rsplit(".", 1)[0]
    nxt = PROJECTS[(i + 1) % len(PROJECTS)]
    sw = "".join(f'<i style="background:{c}"></i>' for c in p["palette"][:5])
    ticks = "".join(f'<li data-en="{esc(en)}">{esc(ar)}</li>' for ar, en in zip(detail["list_ar"], detail["list_en"]))
    tint = p["palette"][0] if p["palette"] else "#ECE8DF"
    main = f'''<section class="shell ph">
  <p class="crumb"><a href="/" data-en="Home">الرئيسية</a><span aria-hidden="true">/</span><a href="/work/" data-en="Work">أعمالي</a><span aria-hidden="true">/</span><span data-en="{esc(p["title_en"])}">{esc(p["title"])}</span></p>
  <h1 class="rv" data-en="{esc(p["title_en"])}">{esc(p["title"])}</h1>
  <p class="lead rv" style="--i:1" data-en="{esc(p["line_en"])}">{esc(p["line"])}</p>
</section>
<section class="shell piece">
  <figure class="piece-art rv" style="background:{tint}">
    <picture>
      <source type="image/webp" srcset="/images/w/{base}-640.webp 640w, /images/w/{base}-1000.webp 1000w" sizes="(max-width:900px) 100vw, 60vw">
      <img src="/{p["image"]}" alt="{esc(p["title"])}" width="{p["size"][0]}" height="{p["size"][1]}" fetchpriority="high" decoding="async">
    </picture>
  </figure>
  <div class="piece-meta card rv" style="--i:1;padding:1.1rem 1.2rem">
    <div class="pm-row"><span class="pm-k" data-en="Type">النوع</span><span class="pm-v" data-en="{esc(p["cat_en"])}">{esc(p["cat"])}</span></div>
    <div class="pm-row"><span class="pm-k" data-en="File">الملف</span><span class="pm-v num">{p["fmt"]} · {p["kb"]} KB · {p["size"][0]}×{p["size"][1]}</span></div>
    <div class="pm-row"><span class="pm-k" data-en="Colours">الألوان</span><span class="pm-v sw">{sw}</span></div>
    <div class="pm-row" style="border-bottom:0"><span class="pm-k" data-en="Delivery">التسليم</span><span class="pm-v" data-en="Two days">يومين</span></div>
    <a class="btn btn--brand btn--block" style="margin-top:1rem" href="/order/?work={slug}" data-en="Order one like this">اطلب تصميم زي ده</a>
  </div>
</section>
<section class="shell sec">
  <div class="sec-hd rv"><div><h2 data-en="In the feed">في الفيد</h2><p data-en="The same design as it lands in a client's feed.">نفس التصميم زي ما هيظهر في فيد العميل.</p></div></div>
  <div class="feed-wrap rv">
    <div class="phone"><div class="feed">
      <div class="feed-head"><span class="fh-av">DESF</span><span class="fh-name">desf.eg</span><span class="fh-dots">•••</span></div>
      <div class="feed-img"><img src="/images/w/{base}-1000.webp" alt="{esc(p["title"])}" width="{p["size"][0]}" height="{p["size"][1]}" decoding="async"></div>
      <div class="feed-acts">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.3-7-9.2A4 4 0 0 1 12 7a4 4 0 0 1 7 3.8C19 15.7 12 20 12 20Z"/></svg>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a7 7 0 0 1-7 7H8l-4 3v-4.6A7 7 0 0 1 9 5h4a7 7 0 0 1 7 7Z"/></svg>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 3v13"/><path d="M8 7l4-4 4 4"/></svg>
        <svg class="save" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4Z"/></svg>
      </div>
      <div class="feed-cap"><b>desf.eg</b><span data-en="{esc(p["title_en"])}">{esc(p["title"])}</span></div>
    </div></div>
    <div class="feed-note">
      <p data-en="The design is made to work in a feed: the product is clear before anyone taps, and the words still read on a small screen.">التصميم بيتعمل عشان يشتغل في الفيد: المنتج واضح قبل ما حد يدوس، والكلام بيتقرا على شاشة صغيرة.</p>
      <p class="cap" data-en="A preview of the design in place, not a screenshot of a real account.">ده عرض للتصميم في مكانه، مش صورة من حساب حقيقي.</p>
    </div>
  </div>
</section>
<section class="shell piece-notes">
  <div class="rv">
    <h2 style="font-size:1.25rem;font-weight:600;margin-bottom:.8rem" data-en="In the design">اللي في التصميم</h2>
    <p data-en="{esc(detail["en"][0])}">{detail["ar"][0]}</p>
    <p data-en="{esc(detail["en"][1])}">{detail["ar"][1]}</p>
  </div>
  <div class="card rv" style="--i:1;padding:1.1rem 1.2rem">
    <h2 style="font-size:1rem;font-weight:600;margin-bottom:.8rem" data-en="At a glance">باختصار</h2>
    <ul class="ticks">{ticks}</ul>
  </div>
</section>
<div class="shell piece-next">
  <a class="lnk lnk--quiet" href="/work/" data-en="All the work">كل الأعمال</a>
  <a class="lnk" href="/work/{slug_of(nxt)}/"><span data-en="Next">التالي</span>: <span data-en="{esc(nxt["title_en"])}">{esc(nxt["title"])}</span></a>
</div>'''
    return page(f"work/{slug}/index.html", f'{p["title"]} · DESF',
                p["line"], main, active="/work/", og=f"/images/og/{slug}.jpg")

def build_about():
    en_price = {"من ٤٠٠ ج.م": "from 400 EGP", "٢٥٠ ج.م · باقة ١٢ بوست ١٢٠٠ ج.م": "250 EGP · 12-post pack 1200 EGP",
                "١٢٠٠ ج.م": "1200 EGP", "من ٣٥٠ ج.م": "from 350 EGP"}
    svc = "".join(f'''<article class="card scard rv" style="--i:{i}">
  <h3 data-en="{esc(en)}">{esc(ar)}</h3>
  <p data-en="{esc(den)}">{esc(dar)}</p>
  <p class="svc-price num" data-en="{esc(en_price.get(p1, p1))}">{p1}</p>
</article>''' for i, (ar, en, dar, den, p1) in enumerate(SERVICES))
    steps = "".join(f'''<article class="card scard rv" style="--i:{i}">
  <b class="num">{i+1:02d}</b>
  <h3 data-en="{esc(en)}">{esc(ar)}</h3>
  <p data-en="{esc(den)}">{esc(dar)}</p>
</article>''' for i, (ar, en, dar, den) in enumerate(ORDER_STEPS))
    main = f'''<section class="shell ph">
  <p class="crumb"><a href="/" data-en="Home">الرئيسية</a><span aria-hidden="true">/</span><span data-en="About">عنّي</span></p>
  <h1 class="rv" data-en="Saif Badawi, graphic designer.">سيف بدوي، مصمم جرافيك.</h1>
  <p class="lead rv" style="--i:1" data-en="I design product ads, brand identities and social media posts for small shops and young brands.">بصمّم إعلانات منتجات وهوية بصرية وبوستات سوشيال ميديا لمحلات وبراندات صغيرة.</p>
</section>
<section class="shell sec" style="padding-top:clamp(1rem,2vw,1.6rem)">
  <div class="prose">
    <div class="rv">
      <p data-en="I like design that is quiet and gets the message across. Every element has a reason: the product first, the words second, and nothing in between that does not help someone decide.">بحب التصميم الهادي اللي يوصّل الرسالة بوضوح. كل عنصر له سبب: المنتج الأول، وبعده الكلام، ومفيش حاجة في النص مش بتساعد حد يقرر.</p>
      <p data-en="I work on product ads, brand identity, and social media design. What you get at the end is files ready to post or ready to print, with two rounds of revisions on every design.">بشتغل على إعلانات المنتجات، الهوية البصرية، وتصميم السوشيال ميديا. اللي بتاخده في الآخر ملفات جاهزة للنشر أو للطباعة، مع تعديلين على كل تصميم.</p>
    </div>
    <ul class="about-side rv" style="--i:1">
      <li><span data-en="Where">المكان</span><b data-en="Egypt">مصر</b></li>
      <li><span data-en="Languages">اللغات</span><b data-en="Arabic first, English on request">عربي أولاً، وإنجليزي لو محتاجه</b></li>
      <li><span data-en="Delivery">التسليم</span><b data-en="Two days">يومين</b></li>
      <li><span data-en="Revisions">التعديلات</span><b data-en="Two per design">تعديلين لكل تصميم</b></li>
      <li><span data-en="Payment">الدفع</span><b data-en="50% up front">٥٠٪ مقدم</b></li>
    </ul>
  </div>
</section>
<section class="shell sec">
  <div class="sec-hd rv"><div><h2 data-en="What I do">بشتغل إيه</h2><p data-en="Prices and terms are on the pricing page.">الأسعار والشروط في صفحة الأسعار.</p></div>
  <a class="sec-more" href="/prices/" data-en="Prices">الأسعار <span aria-hidden="true">←</span></a></div>
  <div class="grid grid--work">{svc}</div>
</section>
<section class="shell sec">
  <div class="sec-hd rv"><div><h2 data-en="How it goes">الشغل بيمشي إزاي</h2><p data-en="The same three steps, with the first draft and two revisions in between.">نفس التلات خطوات، وفي النص أول تصور وتعديلين قبل التسليم.</p></div></div>
  <div class="grid grid--work">{steps}</div>
</section>
{closing()}'''
    return page("about/index.html", "عنّي · DESF",
                "سيف بدوي، مصمم جرافيك: إعلانات منتجات، هوية بصرية، وتصميم سوشيال ميديا لمحلات وبراندات صغيرة.",
                main, active="/about/")

EPISODES = [
    ("01", "videos/ep01.mp4", "videos/ep01-480.mp4", "videos/ep01-360.mp4", "images/course/ep01.jpg",
     "DESF-EP01.mp4", "الحلقة ١ — ليه صورة واحدة بتخليك تشتري؟", "Episode 1 — Why does one image make you buy?", "١:٤٣", "1:43"),
    ("02", "videos/ep02.mp4", "videos/ep02-480.mp4", "videos/ep02-360.mp4", "images/course/ep02-poster.jpg",
     "DESF-EP02.mp4", "الحلقة ٢ — عناصر التصميم", "Episode 2 — Elements of design", "١:٥٩", "1:59"),
    ("03", "videos/ep03.mp4", "videos/ep03-480.mp4", "videos/ep03-360.mp4", "images/course/ep03-poster.jpg",
     "DESF-EP03.mp4", "الحلقة ٣ — التباين", "Episode 3 — Contrast", "٢:١٥", "2:15"),
    ("04", "videos/ep04.mp4", "videos/ep04-480.mp4", "videos/ep04-360.mp4", "images/course/ep04-poster.jpg",
     "DESF-EP04.mp4", "الحلقة ٤ — محاذاة", "Episode 4 — Alignment", "٢:١٥", "2:15"),
]

def build_course():
    cards = []
    for num, src, q480, q360, poster, dl, ar, en, dar, den in EPISODES:
        cards.append(f'''<li class="ep-card rv"><button class="ep" type="button" data-src="{src}" data-q480="{q480}" data-q360="{q360}" data-poster="{poster}" data-t="ep{int(num)}_t" data-dl="{dl}" aria-label="شغّل الحلقة">
  <span class="ep-shot"><img src="{poster}" alt="" width="640" height="360" loading="lazy" decoding="async"><span class="ep-play" aria-hidden="true"><i></i></span></span>
  <span class="ep-body"><span class="ep-t"><span class="ep-num num">{num}</span><strong data-en="{esc(en)}">{esc(ar)}</strong></span><span class="ep-dur num" data-en="{den}">{dar}</span></span>
</button></li>''')
    cards.append('''<li class="ep-card ep-soon rv"><div class="ep">
  <span class="ep-shot"></span>
  <span class="ep-body"><span class="ep-t"><span class="ep-num num">05</span><strong data-en="Coming soon">قريباً</strong></span><span class="ep-dur"></span></span>
</div></li>''')
    dialog = open("assets/player-dialog.html", encoding="utf-8").read()
    player = open("assets/player.js", encoding="utf-8").read()
    main = f'''<section class="shell ph">
  <p class="crumb"><a href="/" data-en="Home">الرئيسية</a><span aria-hidden="true">/</span><span data-en="Course">الكورس</span></p>
  <h1 class="rv" data-en="FROM ZERO TO DESIGNER">FROM ZERO TO DESIGNER</h1>
  <p class="lead rv" style="--i:1" data-en="A graphic design series from zero: each episode breaks down one design rule on a real design, and ends with a challenge in the comments.">سلسلة تعلّم الجرافيك ديزاين من الصفر: كل حلقة بتشرح قاعدة من قواعد التصميم على تصميم حقيقي، وفي آخرها تحدي في الكومنتات.</p>
</section>
<section class="shell sec" style="padding-top:clamp(1rem,2vw,1.6rem)">
  <div class="sec-hd rv"><div><h2 data-en="Episodes">الحلقات</h2><p data-en="Four episodes so far, each under three minutes.">أربع حلقات لحد دلوقتي، كل واحدة أقل من تلات دقايق.</p></div></div>
  <ul class="ep-grid">{"".join(cards)}</ul>
</section>'''
    head_html = head("الكورس · DESF", "كورس DESF من الصفر للمصمم: حلقات قصيرة في أساسيات التصميم.", "/course.html")
    head_html = head_html.replace('<link rel="stylesheet" href="/assets/v5.css">',
        '<link rel="stylesheet" href="/assets/course.css">\n<link rel="stylesheet" href="/assets/v5.css">')
    shim = '''<script src="/assets/data.js"></script>
<script>
var lang = (document.documentElement.lang === "en") ? "en" : "ar";
function T(k){ try { return I18N[k] ? I18N[k][lang === "en" ? 1 : 0] : ""; } catch (e) { return ""; } }
addEventListener("desf:lang", function (e) { lang = e.detail; });
</script>'''
    html_out = (head_html + "\n<body>\n" + header("/course.html") + '\n<main id="main">\n' + main +
                "\n</main>\n" + dialog + "\n" + footer() + "\n" + shim + "\n<script>\n" + player + "</script>\n</body>\n</html>\n")
    open("course.html", "w", encoding="utf-8").write(html_out)
    return "course.html"

STATUS_JS = """
(function(){
  var box = document.getElementById("stOut");
  var form = document.getElementById("stForm");
  var inp = document.getElementById("stCode");
  if (!box || !form || !inp) return;
  var L = {
    ar: { wait: "بانتظار تأكيد الدفع", paid: "تم تأكيد الدفع", none: "الكود مش مظبوط.",
          waitTitle: "الطلب لسه بيتأكد.", waitSub: "الكود صح بس الطلب لسه مش ظاهر هنا. بيتأكد في خلال يوم، ولو مستعجل ابعتلي على الإيميل وأنا أرد عليك.",
          noneSub: "الكود شكله DESF-XXXX-XXXX. راجع الإيميل اللي وصلك وقت الطلب، أو ابعتهولي وأنا أتأكد.",
          pack: "الباقة", amount: "المبلغ", ordered: "تاريخ الطلب", paidOn: "اتأكد في",
          waitNote: "لو دفعت بالفعل، ابعتهولي على الإيميل وأنا بأكد الطلب هنا.",
          mail: "ابعتلي على الإيميل", bad: "الكود مش مظبوط. الكود شكله DESF-XXXX-XXXX." },
    en: { wait: "Waiting for payment confirmation", paid: "Payment confirmed", none: "That code does not look right.",
          waitTitle: "This order is still being confirmed.", waitSub: "The code is fine but the order is not showing here yet. It appears within a day. If you need it sooner, email me and I will answer.",
          noneSub: "Check the code in your order email, or write to me and I will look it up.",
          pack: "Package", amount: "Amount", ordered: "Ordered", paidOn: "Confirmed",
          waitNote: "Already paid? Send me the transfer on email and I will confirm it here.",
          mail: "Email me", bad: "That code does not look right. Codes look like DESF-XXXX-XXXX." }
  };
  var MAIL = String.fromCharCode(115,101,105,102,98,97,100,97,119,121,53,56,64,103,109,97,105,108,46,99,111,109);
  function lang(){ return (document.documentElement.lang || "ar").slice(0,2) === "en" ? "en" : "ar"; }
  function norm(s){ return (s || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); }
  function pretty(s){
    var n = norm(s);
    return n.length === 12 ? n.slice(0,4) + "-" + n.slice(4,8) + "-" + n.slice(8) : (s || "").trim().toUpperCase();
  }
  function money(n){ return new Intl.NumberFormat("en-US").format(n); }
  function amount(o){
    var n = money(o.amount);
    return (o.currency === "EGP" || !o.currency) ? n + " ج.م" : n + " " + o.currency;
  }
  function date(s){
    if (!s) return "";
    var d = new Date(s + "T00:00:00");
    if (isNaN(d.getTime())) return s;
    try { return d.toLocaleDateString(lang() === "en" ? "en-GB" : "ar-EG", { day: "numeric", month: "long", year: "numeric" }); }
    catch (e) { return s; }
  }
  function el(tag, cls, txt){ var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function row(label, value){
    var d = el("div", "st-row");
    d.appendChild(el("span", "st-k", label));
    d.appendChild(el("span", "st-v", value));
    return d;
  }
  function mailLink(txt){
    var a = el("a", "btn btn--ghost", txt);
    a.href = "mailto:" + MAIL + "?subject=" + encodeURIComponent(pretty(inp.value));
    return a;
  }
  function show(kind, order, code){
    var t = L[lang()];
    box.innerHTML = "";
    box.hidden = false;
    if (kind === "waiting") {
      var w = el("div", "st-box st-waiting");
      w.appendChild(el("p", "st-title", t.waitTitle));
      w.appendChild(el("p", "st-sub", t.waitSub));
      w.appendChild(mailLink(t.mail));
      box.appendChild(w);
      return;
    }
    if (kind === "none") {
      var n = el("div", "st-box st-none");
      n.appendChild(el("p", "st-title", t.none));
      n.appendChild(el("p", "st-sub", t.noneSub));
      n.appendChild(mailLink(t.mail));
      box.appendChild(n);
      return;
    }
    var b = el("div", "st-box " + (order.status === "paid" ? "st-ok" : "st-wait"));
    var head = el("div", "st-head");
    var mark = el("span", "st-mark" + (order.status === "paid" ? " is-ok" : ""), order.status === "paid" ? "\u2713" : "\u00b7\u00b7\u00b7");
    head.appendChild(mark);
    var titles = el("div", "st-titles");
    titles.appendChild(el("p", "st-title", order.status === "paid" ? t.paid : t.wait));
    titles.appendChild(el("p", "st-code", pretty(order.code || code)));
    head.appendChild(titles);
    b.appendChild(head);
    var meta = el("div", "st-meta");
    if (order.package) meta.appendChild(row(t.pack, order.package));
    if (order.amount != null) meta.appendChild(row(t.amount, amount(order)));
    if (order.ordered) meta.appendChild(row(t.ordered, date(order.ordered)));
    if (order.status === "paid" && order.paid) meta.appendChild(row(t.paidOn, date(order.paid)));
    b.appendChild(meta);
    if (order.status !== "paid") {
      b.appendChild(el("p", "st-sub", t.waitNote));
      b.appendChild(mailLink(t.mail));
    }
    box.appendChild(b);
  }
  function find(code){
    var want = norm(code);
    if (want.length !== 12) { show("none"); return; }
    var prettyCode = want.slice(0, 4) + "-" + want.slice(4, 8) + "-" + want.slice(8);
    fetch("/status/data/" + prettyCode + ".json?v=" + Date.now(), { cache: "no-store" })
      .then(function(r){
        if (r.status === 404) { show("waiting"); return null; }
        if (!r.ok) { throw new Error("bad"); }
        return r.json();
      })
      .then(function(d){
        if (!d) return;
        if (norm(d.code || "") !== want) { show("waiting"); return; }
        show("found", d, code);
      })
      .catch(function(){ show("waiting"); });
  }
  form.addEventListener("submit", function(e){
    e.preventDefault();
    var code = pretty(inp.value);
    inp.value = code;
    if (norm(code).length !== 12) { show("none"); return; }
    try { history.replaceState(null, "", "/status/?code=" + encodeURIComponent(code)); } catch (err) {}
    find(code);
  });
  var q = new URLSearchParams(location.search).get("code");
  if (q) { inp.value = pretty(q); find(q); }
})();
"""


def build_status():
    main = """<section class="shell ph">
  <p class="crumb"><a href="/" data-en="Home">الرئيسية</a><span aria-hidden="true">/</span><span data-en="Order status">حالة الطلب</span></p>
  <h1 class="rv" data-en="Order status">حالة الطلب</h1>
  <p class="lead rv" style="--i:1" data-en="Write the code from your order email and you will see where it stands.">اكتب الكود اللي وصلك في إيميل الطلب، وهتشوف الطلب واصل فين.</p>
</section>
<section class="shell">
  <form class="card stform rv" id="stForm" novalidate>
    <label for="stCode" data-en="Order code">كود الطلب</label>
    <div class="st-line">
      <input id="stCode" name="code" type="text" inputmode="latin" autocomplete="off" spellcheck="false" dir="ltr" placeholder="DESF-XXXX-XXXX" aria-describedby="stHint">
      <button class="btn btn--brand" type="submit" data-en="Check">اعرف الحالة</button>
    </div>
    <p class="hint" id="stHint" data-en="It is in the subject of the email you got when you sent the order.">الكود موجود في عنوان الإيميل اللي وصلك وقت ما بعتت الطلب.</p>
  </form>
  <div id="stOut" class="rv" hidden></div>
</section>
<script>""" + STATUS_JS + """</script>"""
    return page("status/index.html", "حالة الطلب · DESF",
                "اعرف حالة طلبك على DESF بالكود اللي وصلك في الإيميل: بانتظار تأكيد الدفع أو تم تأكيد الدفع.",
                main)

LEGAL_CSS_HINT = ""


def build_terms():
    main = """<section class="shell ph">
  <p class="crumb"><a href="/" data-en="Home">الرئيسية</a><span aria-hidden="true">/</span><span data-en="Terms">الشروط والأحكام</span></p>
  <h1 class="rv" data-en="Terms and conditions">الشروط والأحكام</h1>
  <p class="lead rv" style="--i:1" data-en="Short and plain. These are the rules I work by, the same ones written on the prices and order pages.">قصيرة وواضحة. دي القواعد اللي بشتغل بيها، نفس اللي مكتوب في صفحة الأسعار وصفحة الطلب.</p>
</section>
<section class="shell legal">
  <div class="card legal-card rv">
    <h2 data-en="The order">الطلب</h2>
    <p data-en="You send the order from the order page. I reply within a day, and the package, the price and the date are confirmed in writing before any work starts.">بتبعت الطلب من صفحة الطلب. برد عليك في يوم، والباقة والسعر والميعاد بيتأكدوا كتابةً قبل ما أي شغل يبدأ.</p>
    <h2 data-en="Payment">الدفع</h2>
    <p data-en="50% up front, the rest when the files are delivered. Payment by Vodafone Cash or InstaPay, to the number I send you in the reply. Nothing is paid on this site.">٥٠٪ مقدم، والباقي وقت تسليم الملفات. الدفع فودافون كاش أو إنستاباي على الرقم اللي ببعتهولك في الرد. مفيش أي دفع على الموقع نفسه.</p>
    <h2 data-en="Delivery">التسليم</h2>
    <p data-en="Two days after I have everything: the photos, the logo and the text you want on the design. The two days start when the last file arrives, not when the order is sent.">يومين بعد ما توصلني كل حاجة: الصور واللوجو والكلام اللي عايزه على التصميم. اليومين بيبدأوا من آخر ملف بيوصلني، مش من وقت إرسال الطلب.</p>
    <h2 data-en="Revisions">التعديلات</h2>
    <p data-en="The first draft, then two rounds of revisions inside the same idea. Changing the idea itself is a new order.">أول تصور، وبعده تعديلين جوه نفس الفكرة. تغيير الفكرة نفسها يعتبر طلب جديد.</p>
    <h2 data-en="The files">الملفات</h2>
    <p data-en="You get files ready to publish or ready to print. The design becomes yours once the full amount is paid.">بتستلم ملفات جاهزة للنشر أو جاهزة للطباعة. التصميم بيبقى ملكك بعد سداد المبلغ كامل.</p>
    <h2 data-en="What you send me">اللي بتبعتهولي</h2>
    <p data-en="The photos, the fonts and the logos you send must be yours or licensed to you. I do not use anything I am not allowed to use.">الصور والخطوط واللوجوهات اللي بتبعتها لازم تكون ملكك أو مرخّصة لك. مش بستخدم أي حاجة مش مسموح لي بيها.</p>
    <h2 data-en="Cancellation">الإلغاء</h2>
    <p data-en="You can cancel before the work starts and the deposit comes back in full. Once the work has started, see the refund page.">تقدر تلغي قبل ما الشغل يبدأ والمقدم يرجع كامل. بعد ما الشغل يبدأ، شوف صفحة الاسترجاع.</p>
    <h2 data-en="Contact">التواصل</h2>
    <p data-en="Everything by email: {MAIL}. I answer within a day.">كل حاجة على الإيميل: {MAIL}. برد في يوم.</p>
  </div>
</section>"""
    main = main.replace("{MAIL}", MAIL)
    return page("terms/index.html", "الشروط والأحكام · DESF",
                "شروط وأحكام العمل مع DESF: الطلب، الدفع ٥٠٪ مقدم، التسليم في يومين، تعديلين، والملكية بعد السداد.",
                main)


def build_refund():
    main = """<section class="shell ph">
  <p class="crumb"><a href="/" data-en="Home">الرئيسية</a><span aria-hidden="true">/</span><span data-en="Refund and cancellation">الاسترجاع والإلغاء</span></p>
  <h1 class="rv" data-en="Refund and cancellation">الاسترجاع والإلغاء</h1>
  <p class="lead rv" style="--i:1" data-en="Plain about what can be undone and what cannot, so nobody is surprised.">واضحة عن اللي ينفع يترجع واللي مينفعش، عشان محدش يتفاجئ.</p>
</section>
<section class="shell legal">
  <div class="card legal-card rv">
    <h2 data-en="Before the work starts">قبل ما الشغل يبدأ</h2>
    <p data-en="Cancel any time before I start and the deposit is returned in full, by the same way you paid.">لو ألغيت قبل ما أبدأ، المقدم بيرجع كامل بنفس طريقة الدفع.</p>
    <h2 data-en="After the work has started">بعد ما الشغل يبدأ</h2>
    <p data-en="The deposit covers the work already done and is not returned. If you stop halfway, you pay for what was made and nothing more, and I send you what exists.">المقدم بيغطي الشغل اللي اتعمل ومش بيرجع. لو وقفت في النص، بتدفع عن اللي اتعمل وبس، وببعتلك اللي اتعمل.</p>
    <h2 data-en="After delivery">بعد التسليم</h2>
    <p data-en="Finished files are digital and cannot be returned, so there is no refund once they are delivered. If something in the file is wrong, I fix it.">الملفات بعد التسليم رقمية ومينفعش ترجع، فمفيش استرجاع بعد التسليم. لو فيه حاجة غلط في الملف، بصلحها.</p>
    <h2 data-en="If I cannot do the work">لو أنا مش قادر أكمّل</h2>
    <p data-en="If I cannot finish for a reason on my side, you get back everything you paid for the part I did not do.">لو مش قادر أكمّل لسبب من ناحيتي، بترجعلك كل حاجة دفعت عنها وما اتعملش.</p>
    <h2 data-en="How to ask">إزاي تطلب</h2>
    <p data-en="Write to {MAIL} with your order code. I answer within a day.">ابعت على {MAIL} ومعاك كود الطلب. برد في يوم.</p>
  </div>
</section>"""
    main = main.replace("{MAIL}", MAIL)
    return page("refund/index.html", "الاسترجاع والإلغاء · DESF",
                "سياسة الاسترجاع والإلغاء في DESF: المقدم يرجع كامل قبل بدء الشغل، وبعد البدء بيغطي الشغل اللي اتعمل.",
                main)

def build_404():
    main = '''<section class="shell ph" style="padding-block:clamp(3rem,8vw,6rem)">
  <p class="crumb"><span data-en="Error 404">خطأ ٤٠٤</span></p>
  <h1 class="rv" data-en="This page is not here.">الصفحة دي مش موجودة.</h1>
  <p class="lead rv" style="--i:1" data-en="The link may be old, or the page moved. Everything on the site is one click away.">يمكن اللينك قديم، أو الصفحة اتنقلت. كل حاجة على الموقع على بعد كليك.</p>
  <div class="hero-act rv" style="--i:2">
    <a class="btn btn--brand" href="/" data-en="Home">الرئيسية</a>
    <a class="btn btn--ghost" href="/work/" data-en="See the work">شوف الأعمال</a>
    <a class="btn btn--ghost" href="/prices/" data-en="Prices">الأسعار</a>
  </div>
</section>'''
    return page("404.html", "الصفحة مش موجودة · DESF", "الصفحة غير موجودة على موقع DESF.", main)

if __name__ == "__main__":
    build_home()
    build_prices()
    build_order()
    build_work()
    for i, p in enumerate(PROJECTS):
        build_piece(p, i)
    build_about()
    build_status()
    build_terms()
    build_refund()
    build_course()
    build_404()
    print("v5 built")
