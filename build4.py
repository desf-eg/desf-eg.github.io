# -*- coding: utf-8 -*-
"""DESF v4 — writes complete pages from content.py and the project list.
No patching of existing output: every run produces the same bytes."""
import os, re, json, html
from content import DESIGN_DETAIL, PACKAGES, INCLUDED, PAYTERMS, FAQ, PROCESS, COURSE, SERVICES

BASE = "https://desf-eg.github.io"

def esc(s):
    return html.escape(str(s), quote=True)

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
        out.append(dict(title=g("title"), title_en=g("title_en"), cat=g("category"),
                        cat_en=g("category_en"), image=g("image"), thumb=g("thumb"),
                        line=g("line"), line_en=g("line_en"), fmt=g("fmt", "JPG"),
                        kb=gn("kb"), palette=re.findall(r'"([^"]+)"', pal.group(1)) if pal else [],
                        size=(int(size.group(1)), int(size.group(2))) if size else (1000, 1000)))
    return out

PROJECTS = load_projects()
SLUGS = json.load(open("assets/slugs.json", encoding="utf-8"))
def slug_of(p):
    return SLUGS.get(p["image"], "")

NAV = [("/work/", "أعمالي", "Work"), ("/prices/", "الأسعار", "Pricing"),
       ("/about/", "عنّي", "About"), ("/course.html", "الكورس", "Course")]

def head(title, desc, path, og, en_title=None, ld=None):
    h = ['<!doctype html>', '<html lang="ar" dir="rtl">', '<head>',
         '<meta charset="utf-8">',
         '<meta name="viewport" content="width=device-width,initial-scale=1">',
         f'<title>{esc(title)}</title>',
         f'<meta name="description" content="{esc(desc)}">',
         f'<link rel="canonical" href="{BASE}{path}">',
         '<meta name="theme-color" content="#F4F2ED">',
         '<link rel="icon" href="/favicon-32.png" sizes="32x32">',
         '<link rel="icon" href="/favicon.png" sizes="512x512">',
         '<link rel="apple-touch-icon" href="/icons/icon-192.png">',
         '<link rel="preload" href="/assets/fonts/plex-ar-regular.woff2" as="font" type="font/woff2" crossorigin>',
         '<link rel="preload" href="/assets/fonts/plex-ar-semibold.woff2" as="font" type="font/woff2" crossorigin>',
         '<meta property="og:type" content="website">',
         '<meta property="og:site_name" content="DESF">',
         f'<meta property="og:url" content="{BASE}{path}">',
         f'<meta property="og:title" content="{esc(title)}">',
         f'<meta property="og:description" content="{esc(desc)}">',
         f'<meta property="og:image" content="{BASE}{og}">',
         '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
         '<meta name="twitter:card" content="summary_large_image">',
         f'<meta name="twitter:title" content="{esc(title)}">',
         f'<meta name="twitter:description" content="{esc(desc)}">',
         f'<meta name="twitter:image" content="{BASE}{og}">',
         '<link rel="manifest" href="/manifest.webmanifest">',
         '<link rel="stylesheet" href="/assets/v4.css">',
         '<script src="/assets/v4.js" defer></script>']
    if ld:
        h.append('<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>')
    h.append('</head>')
    return "\n".join(h)

def mast(active=""):
    links = "".join(
        f'<a href="{u}" data-en="{en}"' + (' aria-current="page"' if u == active else "") + f'>{ar}</a>'
        for u, ar, en in NAV)
    return f'''<a class="skip" href="#main">تخطَّ إلى المحتوى</a>
<header class="mast"><div class="shell mast-in">
  <a class="brand" href="/">DESF</a>
  <nav class="nav" id="nav">{links}</nav>
  <div class="mast-act">
    <button class="lang" id="langBtn" type="button" aria-label="English">EN</button>
    <a class="order-link" href="/order/" data-en="Start an order">اطلب تصميم</a>
  </div>
  <button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="nav" data-en="Menu">القائمة</button>
</div></header>'''

def foot():
    links = "".join(f'<a href="{u}" data-en="{en}">{ar}</a>' for u, ar, en in NAV)
    return f'''<footer class="foot">
  <div class="shell foot-in">
    <span class="brand" style="font-size:.8rem">DESF</span>
    <span class="foot-links">{links}<a href="/order/" data-en="Order">اطلب تصميم</a></span>
  </div>
  <div class="shell colophon">© ٢٠٢٦ DESF · <span data-en="Designed and built by Saif Badawi">تصميم وتنفيذ سيف بدوي</span></div>
</footer>'''

def page(path, title, desc, body, og="/images/og/home.jpg", ld=None):
    html_out = head(title, desc, path, og, ld=ld) + "\n<body>\n" + mast(body["active"]) + "\n<main id=\"main\">\n" + body["main"] + "\n</main>\n" + foot() + "\n</body>\n</html>\n"
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    open(path, "w", encoding="utf-8").write(html_out)
    return path

# ---------------------------------------------------------------- pieces
def wrows(items):
    out = []
    for i, p in enumerate(items, 1):
        slug = slug_of(p)
        out.append(f'''<a class="wrow" href="/work/{slug}/">
<span class="wrow-i num">{i:02d}</span>
<span><span class="wrow-t" data-en="{esc(p["title_en"])}">{esc(p["title"])}</span><span class="wrow-c" data-en="{esc(p["cat_en"])}">{esc(p["cat"])}</span></span>
<span class="wrow-d" data-en="{esc(p["line_en"])}">{esc(p["line"])}</span>
<span class="wrow-th"><img src="{p["thumb"]}" alt="{esc(p["title"])}" width="640" height="640" loading="lazy" decoding="async"></span>
<span class="wrow-go" aria-hidden="true">↗</span>
</a>''')
    return '<div class="rows">' + "".join(out) + "</div>"

def ptable():
    rows = []
    for p in PACKAGES:
        pre = '<small data-en="from">من</small> ' if p["from_ar"] else ""
        feat = " is-feat" if p.get("feat") else ""
        unit = f' <small data-en="{esc(p["unit_en"])}">{esc(p["unit_ar"])}</small>' if p["unit_ar"] else ""
        rows.append(f'''<div class="prow{feat}">
<span class="prow-n"><span data-en="{esc(p["en"])}">{esc(p["ar"])}</span></span>
<span class="prow-d"><span data-en="{esc(p["en_what"])}">{esc(p["ar_what"])}</span></span>
<span class="prow-t" data-en="{esc(p["en_time"])}">{esc(p["ar_time"])}</span>
<span class="prow-p num">{pre}{p["price"]} <small data-en="EGP">ج.م</small>{unit}</span>
</div>''')
    return '<div class="ptable">' + "".join(rows) + "</div>"

def steps():
    out = []
    for i, (ar, en, dar, den) in enumerate(PROCESS, 1):
        out.append(f'''<div class="step"><span class="step-i num">{i:02d}</span>
<h3 class="step-t" data-en="{esc(en)}">{esc(ar)}</h3>
<p class="step-p" data-en="{esc(den)}">{esc(dar)}</p></div>''')
    return '<div class="steps">' + "".join(out) + "</div>"

def sec(idx, title_ar, title_en, note_ar, note_en, inner, act=""):
    return f'''<section class="shell sec">
<div class="sec-head"><span class="sec-idx num">{idx}</span>
<h2 class="sec-title" data-en="{esc(title_en)}">{esc(title_ar)}</h2>
<p class="sec-note" data-en="{esc(note_en)}">{esc(note_ar)}</p></div>
{inner}
{act}
</section>'''

def closing():
    return f'''<section class="shell closing">
<h2 data-en="Have an idea? Send the order and I reply within a day.">عندك فكرة؟ ابعت الطلب، وأنا برد عليك في يوم.</h2>
<div class="closing-act"><a class="btn btn--brand" href="/order/" data-en="Start an order">اطلب تصميم</a>
<a class="lnk" href="/prices/" data-en="See the prices">شوف الأسعار</a></div>
</section>'''

# ---------------------------------------------------------------- home
def build_home():
    hero_p = next(p for p in PROJECTS if p["image"].endswith("msi.jpg"))
    feat = [p for p in PROJECTS if p["image"].endswith(("msi.jpg", "hoodie.jpg", "earbuds.jpg", "shawarma.jpg"))]
    hero = f'''<section class="shell hero">
<div>
  <p class="hero-meta cap"><span><span class="dot"></span><span data-en="Available for work">متاح لشغل جديد</span></span><span data-en="Product ads · Brand identity">إعلانات منتجات · هوية بصرية</span><span data-en="Two-day delivery">التسليم يومين</span></p>
  <h1 data-en="An ad that reads in a second.">إعلان يتقرا في ثانية.</h1>
  <p class="hero-lead" data-en="I am Saif Badawi. I design product ads and brand identities for small shops and young brands, with one clear idea and nothing crowding it.">أنا سيف بدوي. بصمّم إعلانات منتجات وهوية بصرية لمحلات وبراندات صغيرة، بفكرة واضحة وبدون زحمة.</p>
  <div class="hero-act"><a class="btn" href="/order/" data-en="Start an order">اطلب تصميم</a><a class="lnk" href="/work/" data-en="See the work">شوف الأعمال</a></div>
</div>
<figure class="hero-fig hero-media">
  <img src="/images/w/msi-1000.webp" alt="{esc(hero_p["title"])}" width="1000" height="1071" fetchpriority="high" decoding="async">
  <figcaption><span data-en="{esc(hero_p["title_en"])}">{esc(hero_p["title"])}</span><span data-en="Product ad">إعلان منتج</span></figcaption>
</figure>
</section>'''
    act_work = '<p style="margin-top:1.2rem"><a class="lnk" href="/work/" data-en="All eleven designs">كل التصاميم، أحد عشر</a></p>'
    act_price = '<p style="margin-top:1.2rem"><a class="lnk" href="/prices/" data-en="All the details">كل التفاصيل</a></p>'
    about = f'''<div class="prose">
<div><p data-en="A graphic designer. I like design that is quiet and gets the message across; every element has to have a reason to be there.">مصمم جرافيك، بحب التصميم الهادي اللي يوصّل الرسالة بوضوح. كل عنصر في التصميم لازم يكون له سبب.</p>
<p data-en="I work on product ads, brand identity and social media design. What you get at the end is files ready to post or to print.">بشتغل على إعلانات المنتجات، الهوية البصرية، وتصميم السوشيال ميديا. التسليم ملفات جاهزة للنشر أو للطباعة.</p></div>
<div class="margin-note"><span data-en="Alexandria, Egypt. Working with shops anywhere in the country.">مصر. بشتغل مع محلات في أي محافظة.</span><br><span data-en="Arabic first, English on request.">عربي أولاً، وإنجليزي لو محتاجه.</span></div>
</div>'''
    main = "\n".join([
        hero,
        sec("01", "الشغل", "Work", "أربعة من التصاميم. الباقي في صفحة الأعمال.", "Four of them. The rest are on the work page.", wrows(feat), act_work),
        sec("02", "الباقات", "Packages", "السعر في الصفحة بداية، وبيتأكد قبل ما الشغل يبدأ.", "The price on the page is a starting point, confirmed before any work starts.", ptable(), act_price),
        sec("03", "الطريقة", "How it goes", "من أول رسالة لحد الملفات في إيدك.", "From the first message to the files in your hand.", steps()),
        sec("04", "عنّي", "About", "شغل تصميم، مش كلام.", "Design work, not talk.", about),
        closing(),
    ])
    return page("index.html", "DESF · سيف بدوي — مصمم جرافيك",
                "إعلانات منتجات وهوية بصرية لمحلات وبراندات صغيرة. تصميم يتقرا في ثانية، وتسليم في يومين.",
                {"active": "/", "main": main},
                ld={"@context": "https://schema.org", "@type": "Person", "name": "Saif Badawi",
                    "alternateName": "DESF", "jobTitle": "Graphic designer",
                    "url": BASE, "worksFor": {"@type": "Organization", "name": "DESF"}})

# ---------------------------------------------------------------- prices
def build_prices():
    inc = "".join(f'<li data-en="{esc(en)}">{esc(ar)}</li>' for ar, en in INCLUDED)
    pay = "".join(f'<li data-en="{esc(en)}">{esc(ar)}</li>' for ar, en in PAYTERMS)
    faq = "".join(f'<div class="faq-row"><dt class="faq-q" data-en="{esc(qen)}">{esc(qar)}</dt>'
                  f'<dd class="faq-a" data-en="{esc(aen)}">{esc(aar)}</dd></div>' for qar, qen, aar, aen in FAQ)
    main = f'''<section class="shell phead">
<p class="crumb"><a href="/" data-en="Home">الرئيسية</a><span>/</span><span data-en="Pricing">الأسعار</span></p>
<h1 data-en="Prices">الأسعار</h1>
<p class="lead" data-en="Clear packages, and everything written down before we start.">باقات واضحة، وكل حاجة مكتوبة قبل ما نبدأ.</p>
</section>
<section class="shell sec">
<div class="sec-head"><span class="sec-idx num">01</span><h2 class="sec-title" data-en="Packages">الباقات</h2>
<p class="sec-note" data-en="Five packages. Anything else is priced on the details.">خمس باقات. أي حاجة تانية بتتسعّر على التفاصيل.</p></div>
{ptable()}
</section>
<section class="shell sec">
<div class="sec-head"><span class="sec-idx num">02</span><h2 class="sec-title" data-en="In every package">في كل باقة</h2>
<p class="sec-note" data-en="The same terms whatever you pick.">نفس الشروط في أي باقة تختارها.</p></div>
<div class="cols2"><ul class="ticks">{inc}</ul><ul class="ticks">{pay}</ul></div>
</section>
<section class="shell sec">
<div class="sec-head"><span class="sec-idx num">03</span><h2 class="sec-title" data-en="Questions">أسئلة</h2>
<p class="sec-note" data-en="The ones that come up most.">اللي بيتسأل أكتر.</p></div>
<dl class="faq">{faq}</dl>
</section>
{closing()}'''
    return page("prices/index.html", "الأسعار · DESF",
                "أسعار التصميم: بوست ٢٥٠، إعلان منتج ٤٠٠، باقة ١٢ بوست ١٢٠٠، هوية بصرية ١٢٠٠، بوستر من ٣٥٠. التسليم يومين.",
                {"active": "/prices/", "main": main}, og="/images/og/home.jpg")

# ---------------------------------------------------------------- order
def build_order():
    opts = "".join(f'<option value="{esc(p["ar"])}">{esc(p["ar"])} — {p["price"]} ج.م</option>' for p in PACKAGES)
    main = f'''<section class="shell phead">
<p class="crumb"><a href="/" data-en="Home">الرئيسية</a><span>/</span><span data-en="Order">اطلب تصميم</span></p>
<h1 data-en="Start an order">اطلب تصميم</h1>
<p class="lead" data-en="Write the order here and it comes to my inbox. I reply within a day, confirm the price and the date before anything starts.">اكتب الطلب هنا ويوصلني على الإيميل. برد عليك في يوم، وأأكد السعر والميعاد قبل ما أي شغل يبدأ.</p>
</section>
<section class="shell order">
<form id="orderForm" novalidate>
  <div class="form-grid">
    <div class="field"><label for="f-name" data-en="Your name">الاسم</label><input id="f-name" name="name" type="text" autocomplete="name" required data-en-ph="Saif Badawi" placeholder="سيف بدوي"></div>
    <div class="field"><label for="f-phone" data-en="Phone">التليفون</label><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required data-en-ph="01xxxxxxxxx" placeholder="01xxxxxxxxx"></div>
    <div class="field"><label for="f-email" data-en="Email">الإيميل</label><input id="f-email" name="email" type="email" autocomplete="email" data-en-ph="name@mail.com" placeholder="name@mail.com"></div>
    <div class="field"><label for="f-city" data-en="City or town">المدينة</label><input id="f-city" name="city" type="text" required data-en-ph="Ismailia" placeholder="الإسماعيلية"></div>
    <div class="field field--wide"><label for="f-address" data-en="Address">العنوان</label><input id="f-address" name="address" type="text" autocomplete="street-address" required data-en-ph="District, street, building" placeholder="الحي، الشارع، رقم العمارة"></div>
    <div class="field"><label for="f-pack" data-en="Package">الباقة</label><select id="f-pack" name="pack" required><option value="" selected disabled data-en="Choose one">اختار</option>{opts}<option value="مش متأكد" data-en="Not sure yet">مش متأكد</option></select></div>
    <div class="field"><label for="f-due" data-en="Needed by">محتاجه امتى</label><select id="f-due" name="due" required><option value="" selected disabled data-en="Choose one">اختار</option><option value="في أقرب وقت" data-en="As soon as possible">في أقرب وقت</option><option value="خلال أسبوع" data-en="Within a week">خلال أسبوع</option><option value="خلال أسبوعين" data-en="Within two weeks">خلال أسبوعين</option><option value="مش مستعجل" data-en="No rush">مش مستعجل</option></select></div>
    <div class="field field--wide"><label for="f-details" data-en="What do you need?">المطلوب</label><textarea id="f-details" name="details" required data-en-ph="The product or the shop, who it is aimed at, and what photos or logo you already have." placeholder="المنتج أو المحل، بيستهدف مين، وفيه إيه صور أو لوجو عندك."></textarea></div>
    <div class="field field--wide"><label for="f-budget" data-en="Budget (optional)">الميزانية (اختياري)</label><input id="f-budget" name="budget" type="text" data-en-ph="Anything you have in mind" placeholder="لو عندك رقم في دماغك"></div>
    <div class="form-foot">
      <button class="btn btn--brand" type="submit" data-en="Send the order">ابعت الطلب</button>
      <span class="form-note" data-en="Opens your mail app with the order ready to send. No account needed.">بيفتح برنامج الإيميل عندك والطلب جاهز للإرسال. من غير أي حساب.</span>
    </div>
  </div>
  <p class="form-msg" id="orderMsg" hidden></p>
</form>
<aside class="side-note">
  <h2 data-en="What happens after you send">بيحصل إيه بعد ما تبعت</h2>
  <ul class="side-list">
    <li><b class="num">01</b><span data-en="I read the order and reply within a day on the number or the email you left.">بقرا الطلب وبرد عليك في يوم على الرقم أو الإيميل اللي كتبته.</span></li>
    <li><b class="num">02</b><span data-en="We fix the price and the date, and the work starts after 50% up front.">بنأكد السعر والميعاد، والشغل بيبدأ بعد ٥٠٪ مقدم.</span></li>
    <li><b class="num">03</b><span data-en="First draft, then two rounds of revisions inside the same idea.">أول تصور، وبعده تعديلين جوه نفس الفكرة.</span></li>
    <li><b class="num">04</b><span data-en="Files ready to post or to print, two days after I have your photos and logo.">ملفات جاهزة للنشر أو للطباعة، يومين بعد ما توصلني الصور واللوجو.</span></li>
  </ul>
  <p class="margin-note" style="margin-top:1.2rem"><span data-en="Payment by Vodafone Cash or InstaPay. Nothing is paid on this page.">الدفع فودافون كاش أو إنستاباي. مفيش أي دفع على الصفحة دي.</span></p>
</aside>
</section>'''
    return page("order/index.html", "اطلب تصميم · DESF",
                "اطلب تصميم من سيف بدوي: الاسم، التليفون، العنوان، الباقة، والتفاصيل. الطلب بيوصل على الإيميل والرد في يوم.",
                {"active": "/order/", "main": main})

# ---------------------------------------------------------------- work
def build_work():
    main = f'''<section class="shell phead">
<p class="crumb"><a href="/" data-en="Home">الرئيسية</a><span>/</span><span data-en="Work">أعمالي</span></p>
<h1 data-en="Work">الأعمال</h1>
<p class="lead" data-en="Eleven designs, each with its own page: what the design does and why every element is there.">أحد عشر تصميم، وكل واحد بصفحته: التصميم بيعمل إيه وليه كل عنصر موجود.</p>
</section>
<section class="shell sec" style="padding-top:0">
{wrows(PROJECTS)}
</section>
{closing()}'''
    return page("work/index.html", "الأعمال · DESF",
                "تصاميم سيف بدوي: إعلانات منتجات، هوية بصرية، وتصاميم رياضية، كل تصميم بصفحته.",
                {"active": "/work/", "main": main}, og="/images/og/home.jpg")

def build_piece(p, i):
    slug = slug_of(p)
    detail = DESIGN_DETAIL.get(slug)
    if not detail:
        return None
    base = os.path.basename(p["image"]).rsplit(".", 1)[0]
    nxt = PROJECTS[(i + 1) % len(PROJECTS)]
    sw = "".join(f'<i style="background:{c}"></i>' for c in p["palette"][:5])
    ticks = "".join(f'<li data-en="{esc(en)}">{esc(ar)}</li>' for ar, en in zip(detail["list_ar"], detail["list_en"]))
    main = f'''<section class="shell phead">
<p class="crumb"><a href="/" data-en="Home">الرئيسية</a><span>/</span><a href="/work/" data-en="Work">أعمالي</a><span>/</span><span data-en="{esc(p["title_en"])}">{esc(p["title"])}</span></p>
<h1 data-en="{esc(p["title_en"])}">{esc(p["title"])}</h1>
<p class="lead" data-en="{esc(p["line_en"])}">{esc(p["line"])}</p>
</section>
<section class="shell piece">
<figure class="piece-art">
  <picture>
    <source type="image/webp" srcset="/images/w/{base}-640.webp 640w, /images/w/{base}-1000.webp 1000w" sizes="(max-width:900px) 100vw, 60vw">
    <img src="{p["image"]}" alt="{esc(p["title"])}" width="{p["size"][0]}" height="{p["size"][1]}" fetchpriority="high" decoding="async">
  </picture>
</figure>
<div class="piece-meta">
  <div class="pm-row"><span class="pm-k" data-en="Type">النوع</span><span class="pm-v" data-en="{esc(p["cat_en"])}">{esc(p["cat"])}</span></div>
  <div class="pm-row"><span class="pm-k" data-en="File">الملف</span><span class="pm-v num">{p["fmt"]} · {p["kb"]} KB · {p["size"][0]}×{p["size"][1]}</span></div>
  <div class="pm-row"><span class="pm-k" data-en="Colours">الألوان</span><span class="pm-v sw">{sw}</span></div>
  <div class="pm-row"><span class="pm-k" data-en="Delivery">التسليم</span><span class="pm-v" data-en="Two days">يومين</span></div>
  <div style="padding-top:1.3rem"><a class="btn" href="/order/?work={slug}" data-en="Order one like this">اطلب تصميم زي ده</a></div>
</div>
</section>
<section class="shell piece-notes">
<div>
<h2 class="sec-title" data-en="In the design" style="margin-bottom:.9rem">اللي في التصميم</h2>
<p data-en="{esc(detail["en"][0])}">{detail["ar"][0]}</p>
<p data-en="{esc(detail["en"][1])}">{detail["ar"][1]}</p>
</div>
<div>
<h2 class="sec-title" data-en="At a glance" style="margin-bottom:.9rem">باختصار</h2>
<ul class="ticks">{ticks}</ul>
</div>
</section>
<div class="shell piece-next">
  <a class="lnk lnk--quiet" href="/work/" data-en="All the work">كل الأعمال</a>
  <a class="lnk" href="/work/{slug_of(nxt)}/"><span data-en="Next">التالي</span>: <span data-en="{esc(nxt["title_en"])}">{esc(nxt["title"])}</span></a>
</div>'''
    return page(f"work/{slug}/index.html", f'{p["title"]} · DESF',
                p["line"], {"active": "/work/", "main": main}, og=f"/images/og/{slug}.jpg")

# ---------------------------------------------------------------- about
def build_about():
    en_price = {"من ٤٠٠ ج.م": "from 400 EGP", "٢٥٠ ج.م · باقة ١٢ بوست ١٢٠٠ ج.م": "250 EGP · 12-post pack 1200 EGP",
                "١٢٠٠ ج.م": "1200 EGP", "من ٣٥٠ ج.م": "from 350 EGP"}
    svc = "".join(f'''<div class="prow"><span class="prow-n"><span data-en="{esc(en)}">{esc(ar)}</span></span>
<span class="prow-d"><span data-en="{esc(den)}">{esc(dar)}</span></span>
<span class="prow-t" data-en="{esc(en_price.get(p1, p1))}">{p1}</span></div>''' for ar, en, dar, den, p1 in SERVICES)
    main = f'''<section class="shell phead">
<p class="crumb"><a href="/" data-en="Home">الرئيسية</a><span>/</span><span data-en="About">عنّي</span></p>
<h1 data-en="Saif Badawi, graphic designer.">سيف بدوي، مصمم جرافيك.</h1>
<p class="lead" data-en="I design product ads, brand identities and social media posts for small shops and young brands.">بصمّم إعلانات منتجات وهوية بصرية وبوستات سوشيال ميديا لمحلات وبراندات صغيرة.</p>
</section>
<section class="shell sec" style="padding-top:0">
<div class="prose">
<div>
<p data-en="I like design that is quiet and gets the message across. Every element has a reason: the product first, the words second, and nothing in between that does not help someone decide.">بحب التصميم الهادي اللي يوصّل الرسالة بوضوح. كل عنصر له سبب: المنتج الأول، وبعده الكلام، ومفيش حاجة في النص مش بتساعد حد يقرر.</p>
<p data-en="I work on product ads, brand identity, and social media design. What you get at the end is files ready to post or ready to print, with two rounds of revisions on every design.">بشتغل على إعلانات المنتجات، الهوية البصرية، وتصميم السوشيال ميديا. اللي بتاخده في الآخر ملفات جاهزة للنشر أو للطباعة، مع تعديلين على كل تصميم.</p>
</div>
<div class="margin-note"><span data-en="Egypt. Working with shops anywhere in the country.">مصر. بشتغل مع محلات في أي محافظة.</span><br><span data-en="Arabic first, English on request.">عربي أولاً، وإنجليزي لو محتاجه.</span><br><span data-en="Delivery: two days from the moment I have your photos and logo.">التسليم: يومين من وقت ما توصلني الصور واللوجو.</span></div>
</div>
</section>
<section class="shell sec">
<div class="sec-head"><span class="sec-idx num">01</span><h2 class="sec-title" data-en="What I do">بشتغل إيه</h2>
<p class="sec-note" data-en="Prices and terms are on the pricing page.">الأسعار والشروط في صفحة الأسعار.</p></div>
<div class="ptable">{svc}</div>
</section>
<section class="shell sec">
<div class="sec-head"><span class="sec-idx num">02</span><h2 class="sec-title" data-en="How it goes">الشغل بيمشي إزاي</h2>
<p class="sec-note" data-en="Five steps, no surprises.">خمس خطوات، من غير مفاجآت.</p></div>
{steps()}
</section>
{closing()}'''
    return page("about/index.html", "عنّي · DESF",
                "سيف بدوي، مصمم جرافيك: إعلانات منتجات، هوية بصرية، وتصميم سوشيال ميديا لمحلات وبراندات صغيرة.",
                {"active": "/about/", "main": main}, og="/images/og/home.jpg")


# ---------------------------------------------------------------- course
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
    rows = []
    for num, src, q480, q360, poster, dl, ar, en, dar, den in EPISODES:
        rows.append(f'''<li class="ep-row"><button class="ep" type="button" data-src="{src}" data-q480="{q480}" data-q360="{q360}" data-poster="{poster}" data-t="ep{int(num)}_t" data-dl="{dl}" aria-label="شغّل الحلقة">
<span class="ep-num num">{num}</span>
<span class="ep-shot"><img src="{poster}" alt="" width="640" height="360" loading="lazy" decoding="async"><span class="ep-play" aria-hidden="true"><i></i></span></span>
<span class="ep-title" data-en="{esc(en)}">{esc(ar)}</span>
<span class="ep-dur num" data-en="{den}">{dar}</span>
</button></li>''')
    rows.append('''<li class="ep-row ep-soon"><div class="ep"><span class="ep-num num">05</span><span class="ep-shot"></span><span class="ep-title" data-en="Coming soon">قريباً</span><span class="ep-dur"></span></div></li>''')
    dialog = open("assets/player-dialog.html", encoding="utf-8").read()
    player = open("assets/player.js", encoding="utf-8").read()
    main = f'''<section class="shell phead">
<p class="crumb"><a href="/" data-en="Home">الرئيسية</a><span>/</span><span data-en="Course">الكورس</span></p>
<h1 data-en="FROM ZERO TO DESIGNER">FROM ZERO TO DESIGNER</h1>
<p class="lead" data-en="A graphic design series from zero: each episode breaks down one design rule on a real design, and ends with a challenge in the comments.">سلسلة تعلّم الجرافيك ديزاين من الصفر: كل حلقة بتشرح قاعدة من قواعد التصميم على تصميم حقيقي، وفي آخرها تحدي في الكومنتات.</p>
</section>
<section class="shell sec" style="padding-top:0">
<div class="sec-head"><span class="sec-idx num">01</span><h2 class="sec-title" data-en="Episodes">الحلقات</h2>
<p class="sec-note" data-en="Four episodes so far, each under three minutes.">أربع حلقات لحد دلوقتي، كل واحدة أقل من تلات دقايق.</p></div>
<ul class="ep-list">{"".join(rows)}</ul>
</section>'''
    head_html = head("الكورس · DESF", "كورس DESF من الصفر للمصمم: حلقات قصيرة في أساسيات التصميم.",
                     "/course.html", "/images/og/course.jpg")
    head_html = head_html.replace('<link rel="stylesheet" href="/assets/v4.css">',
        '<link rel="stylesheet" href="/assets/v4.css">\n<link rel="stylesheet" href="/assets/course.css">')
    shim = '''<script src="/assets/data.js"></script>
<script>
var lang = (document.documentElement.lang === "en") ? "en" : "ar";
function T(k){ try { return I18N[k] ? I18N[k][lang === "en" ? 1 : 0] : ""; } catch (e) { return ""; } }
addEventListener("desf:lang", function (e) { lang = e.detail; });
</script>'''
    html_out = (head_html + "\n<body>\n" + mast("/course.html") + "\n<main id=\"main\">\n" + main +
                "\n</main>\n" + dialog + "\n" + foot() + "\n" + shim + "\n<script>\n" + player + "</script>\n</body>\n</html>\n")
    open("course.html", "w", encoding="utf-8").write(html_out)
    return "course.html"

def build_404():
    main = '''<section class="shell phead" style="padding-block:clamp(3rem,8vw,6rem)">
<p class="cap" data-en="Error 404">خطأ ٤٠٤</p>
<h1 style="margin-top:.7rem" data-en="This page is not here.">الصفحة دي مش موجودة.</h1>
<p class="lead" data-en="The link may be old, or the page moved. Everything on the site is one click away.">يمكن اللينك قديم، أو الصفحة اتنقلت. كل حاجة على الموقع على بعد كليك.</p>
<div class="closing-act"><a class="btn" href="/" data-en="Home">الرئيسية</a><a class="lnk" href="/work/" data-en="See the work">شوف الأعمال</a><a class="lnk" href="/order/" data-en="Order a design">اطلب تصميم</a></div>
</section>'''
    return page("404.html", "الصفحة مش موجودة · DESF", "الصفحة غير موجودة على موقع DESF.",
                {"active": "", "main": main})

def main():
    build_home()
    build_prices()
    build_order()
    build_work()
    for i, p in enumerate(PROJECTS):
        build_piece(p, i)
    build_about()
    build_course()
    build_404()
    print("v4 built")

if __name__ == "__main__":
    main()
