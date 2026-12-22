# -*- coding: utf-8 -*-
"""Copy for the DESF site: per-design detail, services, FAQ, process.
Only facts already established are stated: delivery 2-3 days for a post or ad
and one week for an identity, 50% up front via Vodafone Cash or InstaPay, two
revisions, client supplies photos and logo, files ready to post or print."""

DESIGN_DETAIL = {
    "msi-gaming-pc": dict(
        ar=[
            "التصميم مبني على كارت واحد على الشمال فيه المعالج والرام والكارت والشاشة، كل قطعة بأيقونتها، والسعر في آخر الكارت بنفس الأحمر. التجميعة على اليمين واقفة في إضاءة حمرا على خلفية داكنة فيها شبكة خفيفة، فالعين تروح للجهاز الأول وبعدها ترجع تقرا الأرقام.",
            "مفيش عنصر تالت بين الكارت والجهاز. الأحمر هو الخيط الوحيد اللي بيوصل الاتنين، وأي لون تاني كان هيقسّم الإعلان نصين.",
        ],
        en=[
            "One card on the left holds the CPU, RAM, GPU and monitor, each with its own icon, with the price closing the same card in red. The build stands on the right under red light on a dark gridded backdrop, so the eye lands on the machine first and then reads the numbers.",
            "Nothing sits between the card and the machine. Red is the only thread joining them; a second colour would have cut the ad in half.",
        ],
        list_ar=["مواصفات كل قطعة بأيقونة", "السعر في نفس الكارت", "أحمر واحد على الجهاز والكارت والخلفية"],
        list_en=["Every spec with its own icon", "The price inside the same card", "One red across the machine, the card and the backdrop"],
    ),
    "apple-cider-vinegar": dict(
        ar=[
            "البرطمان في نص التصميم، والتفاح والخامات حواليه، والضوء جاي من فوق كأنه في بستان. شارة ١٠٠٪ عضوي فوق على اليمين، وكوباية الخل على الشمال عشان توري المنتج نفسه مش البرطمان بس.",
            "الأخضر الداكن في الخلفية والأخضر الفاتح في التفاح بيعملوا تدرج طبيعي، والذهبي في الغطا هو النقطة اللي بتشد العين للنص.",
        ],
        en=[
            "The bottle sits in the middle with the apples and the raw ingredients around it, lit from above like an orchard. A 100% organic badge sits top right and a glass of the vinegar on the left, so the ad shows the product itself, not just the bottle.",
            "Deep green in the backdrop and lighter green in the apples make one natural gradient, and the gold cap is the point that pulls the eye to the copy.",
        ],
        list_ar=["المنتج وسط الخامات الطبيعية", "شارة ١٠٠٪ عضوي", "تدرج أخضر واحد من الخلفية للتفاح"],
        list_en=["The product among its ingredients", "A 100% organic badge", "One green gradient from backdrop to fruit"],
    ),
    "coconut-oil": dict(
        ar=[
            "العلبة على حجر أسود والزيت والجوزة حوالينها، والخلفية سما بدرجات الأزرق. الفوايد في أعمدة على الشمال، كل فايدة في كبسولة بأيقونة، والحجم ٣٠ مل في دايرة صغيرة تحت.",
            "الأزرق هنا مش ديكور: هو اللي بيفصل المنتج الأبيض عن الخلفية ويخلي العلبة هي أول حاجة تشوفها، والنصوص كلها على الجنب عشان متغطيش المنتج.",
        ],
        en=[
            "The jar sits on dark stone with oil and coconut around it against a blue backdrop. The benefits run down the left as pill-shaped rows with an icon each, and the 30 ml size sits in a small circle below.",
            "The blue is doing a job: it separates the white product from the background so the jar reads first, and all the copy is pushed to the side so it never covers the product.",
        ],
        list_ar=["المنتج على حجر بإضاءة ناعمة", "الفوايد في كبسولات بأيقونات", "الأزرق بيفصل المنتج الأبيض عن الخلفية"],
        list_en=["The product on stone under soft light", "Benefits as icon pills", "Blue separating the white product from the backdrop"],
    ),
    "adidas-hoodie": dict(
        ar=[
            "الهودي على منصة دايرية والكشافات جاية من فوق، والخلفية سودة بخطوط ضوء رأسية. اللوجو فوق على الشمال، والاسم تحت، ومفيش أي نص تاني في التصميم.",
            "الإعلان ده مبني على الإضاءة مش على الكلام: الضوء بيعمل شكل الهودي وبيدي القماش ملمس، فالتصميم بيبيع المنتج نفسه من غير ما يقول حاجة عنه.",
        ],
        en=[
            "The hoodie stands on a round podium with spotlights from above and vertical light streaks on black. The logo sits top left, the name below it, and nothing else.",
            "This one is built on light rather than words: the lighting shapes the hoodie and gives the fabric its texture, so the ad sells the product without describing it.",
        ],
        list_ar=["إضاءة استوديو على منصة دايرية", "خطوط ضوء رأسية في الخلفية", "لوجو واسم بس، من غير نص تاني"],
        list_en=["Studio lighting on a round podium", "Vertical light streaks behind", "Logo and name only, no other copy"],
    ),
    "amd-ryzen-earbuds": dict(
        ar=[
            "العلبة مفتوحة والسماعتين جواها، بإضاءة برتقالي على أسود. المواصفات في سطر تحت بأيقونات صغيرة، والسعر ٢٤٩٩ في شارة على اليمين، واسم الموديل RZ-09 فوق.",
            "البرتقالي هو لون الإضاءة والشارة والخطوط مع بعض، فالسعر مش خارج عن التصميم ولا مدسوس فيه، وده اللي بيخلي الإعلان يبان غالي من غير ما يبقى مزدحم.",
        ],
        en=[
            "The case sits open with both earbuds inside, lit orange on black. Specs run along the bottom with small icons, the 2,499 price sits in a badge on the right, and the RZ-09 model name tops it.",
            "Orange carries the lighting, the badge and the rules at once, so the price belongs to the design instead of being tucked into it, which makes the ad read premium without getting crowded.",
        ],
        list_ar=["المنتج مفتوح في مشهد داكن", "المواصفات في شريط سفلي بأيقونات", "السعر في شارة بنفس لون الإضاءة"],
        list_en=["The product open in a dark scene", "Specs in a bottom bar with icons", "The price in a badge matching the lighting"],
    ),
    "ronaldo-1000-goals": dict(
        ar=[
            "التصميم مبني على رقم واحد: ١٠٠٠. الرقم مكتوب بحجم كبير بخط مائل، وصورة اللاعب فوقه على اليمين، وشريط أرقامه مع كل فريق تحت.",
            "الذهبي والأسود بيدوا إحساس جايزة، والنص الإنجليزي \"Soar to the 1000 Goals\" ماشي مع حركة الجسم، فالصورة والكلمة بيقولوا نفس الحاجة.",
        ],
        en=[
            "The design is built on one number: 1000. It is set large in a slanted script, the player's portrait sits above it on the right, and his record with each club runs along the bottom.",
            "Gold and black give it the feel of an award, and the English line follows the movement of the body, so the picture and the words say the same thing.",
        ],
        list_ar=["رقم واحد هو بطل التصميم", "أرقام المسيرة في شريط سفلي", "ذهبي وأسود بإحساس جايزة"],
        list_en=["One number as the hero", "Career numbers in a bottom strip", "Gold and black with the feel of an award"],
    ),
    "ronaldo-manchester-united": dict(
        ar=[
            "التصميم أحمر بالكامل، والصورة الكبيرة للاعب بالكأس في النص، وعلى الجنب شبكة صور صغيرة بتحكي الفترة كلها، والنص تحت بيقفل القصة.",
            "الأحمر هو لون الفريق، فالتصميم كله على لون واحد من غير ما يحتاج إطار أو خلفية تانية، والصورة الكبيرة بتفضل هي المركز.",
        ],
        en=[
            "The whole piece is red, the large photo of the player with the trophy in the middle, a grid of small frames telling the rest of that period at the side, and a block of text closing it underneath.",
            "Red is the club's colour, so the design runs on one colour without needing a frame or a second background, and the big photo stays the centre of it.",
        ],
        list_ar=["أحمر واحد على التصميم كله", "شبكة صور صغيرة للفترة كلها", "الصورة الكبيرة هي المركز"],
        list_en=["One red across the whole piece", "A small photo grid for the period", "The large photo as the centre"],
    ),
    "clover-honey": dict(
        ar=[
            "البرطمان في النص، شمع العسل والزهور حواليه، والعسل بينقط من الملعقة على اليمين. الفوايد في كروت صغيرة تحت، وكل فايدة بأيقونة، والوزن والسعر في شارة على الشمال.",
            "الأصفر والعسلي هو اللون المسيطر، والأخضر في الزهور بيدّي تباين من غير ما يشد العين بعيد عن البرطمان.",
        ],
        en=[
            "The jar sits in the middle with honeycomb and flowers around it and honey running off a dipper on the right. The benefits sit in small cards below, one icon each, and the weight and price in a badge on the left.",
            "Amber and yellow carry the design, and the green in the flowers adds contrast without pulling the eye away from the jar.",
        ],
        list_ar=["المنتج مع شمع العسل والزهور", "الفوايد في كروت بأيقونات", "الوزن والسعر في شارة"],
        list_en=["The product with honeycomb and flowers", "Benefits in icon cards", "Weight and price in a badge"],
    ),
    "adizero-adios-pro-3": dict(
        ar=[
            "الحذاء على منصة داكنة بخطوط ضوء بتطلع من تحته، والخلفية بيضاء بخطوط قطرية. المواصفات بأيقونات على الشمال، والسعر ١٤٩٩٩ في شارة تحت على اليمين.",
            "أبيض على رمادي بيدي إحساس رياضي ونضيف، والخطوط اللي تحت الحذاء بتخلي الصورة كأنها بتتحرك، وده اللي بيخلي الإعلان يناسب حذاء جري.",
        ],
        en=[
            "The shoe stands on a dark podium with light lines rising from beneath it against a white backdrop of diagonal rules. Specs run down the left with icons and the 14,999 price sits in a badge bottom right.",
            "White on grey reads athletic and clean, and the lines under the shoe make the shot feel like it is moving, which is what a running shoe ad needs.",
        ],
        list_ar=["الحذاء على منصة بخطوط ضوء", "المواصفات بأيقونات على الجنب", "السعر في شارة أسفل التصميم"],
        list_en=["The shoe on a podium with light lines", "Specs with icons at the side", "The price in a badge below"],
    ),
    "shawarma-ad": dict(
        ar=[
            "طبق الشاورما في نص التصميم على خلفية برتقالي دافئ، والعنوان فوق بالعربي الكبير، ورقم المحل في دايرة على اليمين واللينك تحت على الشمال.",
            "التصميم ده ليه شغلانة واحدة: ياكل، يتقرا العنوان، يتصل. مفيش مواصفات ولا لوجو كبير، عشان الإعلان يتشاف على الموبايل في نص ثانية.",
        ],
        en=[
            "The plate sits in the middle of a warm orange backdrop, the headline runs across the top in large Arabic, the shop's number sits in a circle on the right and the link along the bottom left.",
            "This one has a single job: look appetising, read the headline, call. No specs and no big logo, so it works on a phone at a glance.",
        ],
        list_ar=["الطبق هو بطل الصورة", "العنوان بحجم كبير فوق", "الرقم في دايرة واللينك تحت"],
        list_en=["The plate as the hero", "A large headline across the top", "The number in a circle, the link below"],
    ),
    "big-chips-ad": dict(
        ar=[
            "كيس الشيبس في النص على ترابيزة خشب، والفلفل الأحمر متوزع حواليه على خلفية خضرا، والعنوان فوق بخط عربي عريض.",
            "الأخضر والأحمر لونين الكيس نفسه، فالتصميم بيستخدم ألوان العلامة بدل ما يضيف ألوان جديدة، والخلفية الخشب بتدّي إحساس إنه على سفرة حقيقية.",
        ],
        en=[
            "The bag sits in the middle on a wooden table with red chillies scattered around it against green, and the headline runs across the top in heavy Arabic type.",
            "Green and red are the bag's own colours, so the ad uses the brand's palette instead of adding new ones, and the wooden table makes it feel like a real table.",
        ],
        list_ar=["ألوان العلامة بس", "خلفية خشب طبيعية", "عنوان عربي عريض فوق"],
        list_en=["The brand's own colours only", "A real wooden table", "A heavy Arabic headline on top"],
    ),
}

SERVICES = [
    ("إعلان منتج", "Product ad",
     "المنتج في مشهد، مع المواصفات والسعر في نفس التصميم، بحيث الإعلان يتقرا في ثانية على الموبايل.",
     "The product in a scene, with its specs and price in the same frame, so the ad reads in a second on a phone.",
     "من ٤٠٠ ج.م"),
    ("بوست سوشيال ميديا", "Social media post",
     "تصميم واحد بمقاس المنصة اللي بتنشر عليها، للناس اللي بتعمل بوست كل فترة مش كل يوم.",
     "One design at the size of the platform you post on, for a shop that posts now and then rather than every day.",
     "٢٥٠ ج.م · باقة ١٢ بوست ١٢٠٠ ج.م"),
    ("هوية بصرية", "Brand identity",
     "لوجو وألوان وخطوط ودليل استخدام مختصر، عشان أي حاجة تطلع من البراند تبقى شكل واحد.",
     "A logo, colours, type and a short usage guide, so everything coming out of the brand looks like one brand.",
     "١٢٠٠ ج.م"),
    ("بوستر ومطبوعات", "Posters and print",
     "بوستر أو مطبوع جاهز للطباعة بمقاسك، بملف بيتسلّم بالـ bleed عشان يطلع مظبوط من المطبعة.",
     "A poster or print piece at your size, delivered with bleed so it comes out of the press correctly.",
     "من ٣٥٠ ج.م"),
]

FAQ = [
    ("التصميم بياخد وقت قد إيه؟", "How long does a design take?",
     "بوست أو إعلان أو هوية بصرية: يومين من وقت ما تستلم الصور واللوجو.",
     "A post, an ad or a brand identity: two days from the moment I have your photos and logo."),
    ("بدفع إزاي؟", "How do I pay?",
     "٥٠٪ مقدم والباقي عند التسليم، فودافون كاش أو إنستاباي.",
     "50% up front and the rest on delivery, by Vodafone Cash or InstaPay."),
    ("فيه تعديلات؟", "Are there revisions?",
     "تعديلين على كل تصميم، داخل نفس الفكرة اللي اتفقنا عليها.",
     "Two rounds on every design, inside the idea we agreed on."),
    ("محتاج أجهز إيه قبل ما نبدأ؟", "What do I need to prepare?",
     "صور المنتج بجودة كويسة، اللوجو لو موجود، وأي نص لازم يظهر زي السعر أو رقم المحل.",
     "Good photos of the product, your logo if you have one, and any text that has to appear, such as the price or the shop's number."),
    ("بتسلّم إيه في الآخر؟", "What do I get at the end?",
     "ملفات جاهزة للنشر، أو جاهزة للطباعة، حسب الشغل.",
     "Files ready to post, or ready to print, depending on the job."),
    ("السعر بيتحدد إمتى؟", "When is the price fixed?",
     "السعر اللي في الصفحة بداية. بيتأكد بعد ما أشوف تفاصيل الشغل، وقبل ما أي شغل يبدأ.",
     "The price on this page is a starting point. It is confirmed after I see the details, and before any work starts."),
    ("باقة الـ١٢ بوست بتنفع لمين؟", "Who is the 12-post pack for?",
     "لمحل أو براند بينشر باستمرار. الباقة بتخلي الـ١٢ بوست بستايل واحد وبتتسلم على دفعات.",
     "A shop or brand that posts regularly. The pack keeps all twelve in one style and is delivered in batches."),
    ("إزاي أطلب؟", "How do I order?",
     "ابعت الطلب من صفحة اطلب تصميم، وأنا برد عليك في يوم.",
     "Send the order from the order page and I reply within a day."),
]

COURSE = dict(
    ar_h="DESF · FROM ZERO TO DESIGNER",
    ar_p="حلقات قصيرة في أساسيات التصميم: ليه صورة واحدة بتخلي حد يشتري، إزاي ترتب العناصر، وإزاي تختار لون وخط. الحلقات على صفحة لوحدها بمشغل فيه السرعة والجودة والتحميل.",
    en_h="DESF · FROM ZERO TO DESIGNER",
    en_p="Short episodes on the basics of design: why one image makes someone buy, how to arrange elements, and how to pick a colour and a typeface. The episodes live on their own page, in a player with speed, quality and download.",
    ar_cta="شوف الحلقات",
    en_cta="See the episodes",
)

PROCESS = [
    ("تبعت الطلب", "You send the brief",
     "اسمك، نوع الشغل، المنتج، الميعاد، والميزانية. اللي هتكتبه بيوصلني على الإيميل على طول.",
     "Your name, the kind of work, the product, the date and the budget. It comes straight to my inbox."),
    ("أرد وأأكد السعر", "I reply and fix the price",
     "بعد ما أشوف التفاصيل بأكد السعر والميعاد قبل ما أي شغل يبدأ، والدفع ٥٠٪ مقدم.",
     "Once I have the details I confirm the price and the date before anything starts, with 50% up front."),
    ("أول تصور", "First draft",
     "بجهز الشكل الأول وتبعتهولك تشوفه وتقول رأيك.",
     "I put the first version together and send it over for you to look at."),
    ("التعديلات", "Revisions",
     "تعديلين على التصميم، لحد ما يوصل للشكل اللي في دماغك.",
     "Two rounds on the design, until it lands where you want it."),
    ("التسليم", "Delivery",
     "ملفات جاهزة للنشر أو للطباعة. بوست أو إعلان: يومين. هوية: يومين.",
     "Files ready to post or print. A post or an ad: two days. Identity: two days."),
]

# ---------------------------------------------------------------- packages (prices page)
PACKAGES = [
    dict(key="post", ar="بوست سوشيال ميديا", en="Social media post",
         ar_what="تصميم واحد بمقاس المنصة اللي هتنشر عليها، جاهز للنشر على طول.",
         en_what="One design at the size of the platform you post on, ready to publish.",
         price="250", from_ar="", from_en="", unit_ar="للتصميم", unit_en="per design",
         ar_list=["تصميم واحد", "مقاس مناسب للمنصة", "تعديلين", "ملف جاهز للنشر"],
         en_list=["One design", "Sized for the platform", "Two revisions", "File ready to post"],
         ar_time="يومين", en_time="Two days", pay="post"),
    dict(key="productAd", ar="إعلان منتج احترافي", en="Professional product ad",
         ar_what="المنتج في مشهد، مع المواصفات والسعر في نفس التصميم، عشان الإعلان يتقرا في ثانية.",
         en_what="The product in a scene with its specs and price in the same frame, so it reads in a second.",
         price="400", from_ar="", from_en="", unit_ar="للتصميم", unit_en="per design",
         ar_list=["المنتج مدموج في مشهد", "المواصفات بأيقونات", "السعر جوه التصميم", "تعديلين"],
         en_list=["Product blended into a scene", "Specs shown with icons", "The price inside the design", "Two revisions"],
         ar_time="يومين", en_time="Two days", pay="productAd",
         tag_ar="الأكثر طلباً", tag_en="Most requested"),
    dict(key="pack12", ar="باقة ١٢ بوست", en="12-post pack",
         ar_what="١٢ تصميم بستايل واحد، تتسلم على دفعات، وحوالي ١٠٠ ج.م للبوست.",
         en_what="Twelve designs in one style, delivered in batches, at about 100 EGP a post.",
         price="1200", was="", from_ar="", from_en="", unit_ar="للباقة", unit_en="per pack",
         ar_list=["١٢ بوست بستايل متناسق", "تسليم على دفعات", "تعديلين على كل بوست", "ملفات جاهزة للنشر"],
         en_list=["12 posts in one consistent style", "Delivered in batches", "Two revisions on every post", "Files ready to post"],
         ar_time="حسب الجدول اللي نتفق عليه", en_time="On the schedule we agree", pay="pack12",
         offer_ar="العرض ساري حتى ٣١/١/٢٠٢٧", offer_en="Offer valid until 31 Jan 2027",
         feat=True),
    dict(key="identity", ar="هوية بصرية", en="Brand identity",
         ar_what="لوجو وألوان وخطوط ودليل استخدام مختصر، عشان أي حاجة تطلع من البراند تبقى شكل واحد.",
         en_what="A logo, colours, type and a short usage guide, so everything from the brand looks like one brand.",
         price="1200", from_ar="", from_en="", unit_ar="للمشروع", unit_en="per project",
         ar_list=["لوجو", "ألوان وخطوط", "دليل استخدام مختصر", "ملفات مفتوحة وجاهزة للطباعة"],
         en_list=["Logo", "Colours and type", "A short usage guide", "Open files, ready to print"],
         ar_time="يومين", en_time="Two days", pay="identity", wide=True),
    dict(key="print", ar="بوستر ومطبوعات", en="Posters and print",
         ar_what="بوستر أو مطبوع بمقاسك، بملف بيتسلّم بالـ bleed عشان يطلع مظبوط من المطبعة.",
         en_what="A poster or print piece at your size, delivered with bleed so it comes out of the press correctly.",
         price="350", from_ar="من", from_en="from", unit_ar="", unit_en="",
         ar_list=["بالمقاس اللي تحتاجه", "ملف بالـ bleed", "جاهز للمطبعة"],
         en_list=["Whatever size you need", "A file with bleed", "Ready for the press"],
         ar_time="يومين", en_time="Two days", wide=True),
]

INCLUDED = [
    ("تعديلين على كل تصميم، جوه نفس الفكرة اللي اتفقنا عليها.",
     "Two rounds on every design, inside the idea we agreed on."),
    ("ملفات جاهزة للنشر، أو جاهزة للطباعة بالـ bleed.",
     "Files ready to post, or ready to print with bleed."),
    ("السعر بيتأكد بعد ما أشوف التفاصيل، وقبل ما أي شغل يبدأ.",
     "The price is confirmed once I see the details, before any work starts."),
    ("الدفع ٥٠٪ مقدم والباقي عند التسليم.",
     "50% up front, the rest on delivery."),
]

PAYTERMS = [
    ("التسليم: يومين للبوست والإعلان وللهوية البصرية.",
     "Delivery: two days for a post, an ad or a brand identity."),
    ("فودافون كاش أو إنستاباي.",
     "Vodafone Cash or InstaPay."),
    ("الأسعار بالجنيه المصري، وبتتأكد قبل بداية الشغل.",
     "Prices are in Egyptian pounds and confirmed before work starts."),
    ("الباقة اللي مش موجودة هنا؟ ابعتلي وأنا أعملك عرض سعر.",
     "Need something that isn't here? Send me a note and I'll price it."),
]

# The same three steps shown on the home page and the about page.
ORDER_STEPS = [
    ("تبعت الطلب", "Send the order",
     "الاسم والتليفون والعنوان واللي محتاجه. الطلب بيوصلني على الإيميل على طول.",
     "Name, phone, address and what you need. It reaches my inbox straight away."),
    ("أرد عليك في يوم", "I reply within a day",
     "بنأكد السعر والميعاد، والشغل بيبدأ بعد ٥٠٪ مقدم.",
     "We fix the price and the date, and the work starts after 50% up front."),
    ("التسليم في يومين", "Delivered in two days",
     "ملفات جاهزة للنشر أو للطباعة، ومعاها تعديلين على كل تصميم.",
     "Files ready to post or to print, with two revisions on every design."),
]
