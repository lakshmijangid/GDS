import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./db.js";
import Product from "./models/Product.js";
import Admin from "./models/Admin.js";
import Settings from "./models/Settings.js";
import Review from "./models/Review.js";

/*
  Seeds the database with its starting data:
  - 1 admin account
  - 1 product (Gajju Digital Stick) with variants, in English and Hindi
  - site settings
  - a few sample reviews (edit or remove them from the admin panel)

  Run with:  npm run seed
*/

/** Seeding logic — also called by demo mode (connectDB must have run first). */
export async function seedData() {

  /* ---------- ADMIN ---------- */
  const email = (process.env.ADMIN_EMAIL || "admin@gajjudigitalstick.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "Gajju@12345";

  let admin = await Admin.findOne({ email });
  if (!admin) {
    admin = await Admin.create({
      name: process.env.ADMIN_NAME || "Gajju Admin",
      email,
      passwordHash: await Admin.hashPassword(password),
      role: "owner",
    });
    console.log(`\u2713 Admin created: ${email}  (password: ${password})`);
  } else {
    console.log(`\u2022 Admin already exists: ${email}`);
  }

  /* ---------- SETTINGS ---------- */
  const s = await Settings.get();
  s.brandName = "Gajju Digital Stick";
  s.announcement = "Cash on Delivery across India · 7-day return · 1-year warranty";
  s.announcementHi = "पूरे भारत में कैश ऑन डिलीवरी · 7 दिन में वापसी · 1 वर्ष की वारंटी";
  s.phone = s.phone || "9999999999";
  s.whatsapp = s.whatsapp || "9999999999";
  s.email = s.email || "care@gajjudigitalstick.com";
  s.addressText = s.addressText || "Gajju Digital Stick, India";
  s.shippingFee = 0;
  s.freeShippingAbove = 0;
  s.codExtraFee = 0;
  s.codEnabled = true;
  s.onlinePaymentEnabled = false;
  await s.save();
  console.log("\u2713 Settings saved");

  /* ---------- PRODUCT ---------- */
  let product = await Product.findOne({});
  const data = {
    name: "Gajju Digital Stick",
    tagline: "Confidence in every step",
    price: 2499,
    mrp: 3999,
    shortDescription:
      "A smart walking stick built for elders — with an LED torch, SOS alarm, anti-slip base and adjustable height. So that the confidence to walk never fades.",
    description: [
      "The Gajju Digital Stick is not just a support — it is your parents' independence. Walking gets harder with age, but with the right support every step becomes easy again.",
      "Made from aircraft-grade aluminium, it is light to carry and still holds up to 120 kg. A built-in LED torch lights the way at night, and in an emergency a single button sets off a loud SOS alarm that can be heard up to 100 metres away.",
      "The anti-slip rubber base keeps its grip on wet and uneven floors alike. The height adjusts across 6 levels, so it is a perfect fit for every build.",
    ],
    images: [
      { url: "/images/product-1.svg", alt: "Gajju Digital Stick — full view" },
      { url: "/images/product-2.svg", alt: "LED torch and SOS button" },
      { url: "/images/product-3.svg", alt: "Anti-slip base close up" },
      { url: "/images/product-4.svg", alt: "Adjustable height levels" },
    ],
    videoUrl: "",
    highlights: [
      "Built-in LED torch — a clear path at night",
      "SOS emergency alarm — heard up to 100 metres away",
      "Anti-slip rubber base — grip even on wet floors",
      "6-level adjustable height — fits every build",
      "Just 480 grams — easy to carry",
      "Supports up to 120 kg",
    ],
    features: [
      {
        icon: "flashlight",
        title: "LED Torch",
        text: "The bright LED in the handle lights the way clearly on a night trip to the bathroom or a walk outside.",
      },
      {
        icon: "siren",
        title: "SOS Alarm",
        text: "One press sets off an alarm heard up to 100 metres away — call for help instantly after a fall or when feeling unwell.",
      },
      {
        icon: "shield",
        title: "Anti-Slip Base",
        text: "The wide rubber base grips firmly everywhere — a wet bathroom, marble floors and rough paths alike.",
      },
      {
        icon: "ruler",
        title: "Adjustable Height",
        text: "6 levels from 76 cm to 96 cm — set the height with one button, without any tools.",
      },
      {
        icon: "feather",
        title: "Light yet Strong",
        text: "Aircraft-grade aluminium — just 480 grams, and yet it comfortably holds up to 120 kg.",
      },
      {
        icon: "battery",
        title: "Long Battery",
        text: "Charge once, walk for 20 days. USB-C charging — the same charger as most phones.",
      },
    ],
    specs: [
      { label: "Material", value: "Aircraft-grade aluminium alloy" },
      { label: "Weight", value: "480 grams" },
      { label: "Height range", value: "76 cm – 96 cm (6 levels)" },
      { label: "Max load", value: "120 kg" },
      { label: "Torch", value: "3W LED, ~60 hours" },
      { label: "Alarm", value: "Up to 110 dB, 100 m range" },
      { label: "Battery", value: "1200 mAh, USB-C charging" },
      { label: "Backup", value: "Up to 20 days per charge" },
      { label: "Warranty", value: "12 months" },
      { label: "Box contains", value: "Stick, USB-C cable, user guide (Hindi + English)" },
    ],
    faqs: [
      {
        q: "Is the stick heavy?",
        a: "Not at all. It weighs just 480 grams — only a little more than a large mobile phone. Elders can use it comfortably all day.",
      },
      {
        q: "How do I adjust the height?",
        a: "There is a push-button lock on the stick. Press the button, set the stick to the height you want, release the button and it locks. No tools needed.",
      },
      {
        q: "How does the SOS alarm work?",
        a: "There is a red button on the handle. Hold it for 2 seconds and a loud alarm starts, audible up to about 100 metres. Press it again to stop.",
      },
      {
        q: "How long does a charge last?",
        a: "With normal use a single charge lasts 15–20 days. It charges over a USB-C cable — the same cable most new phones use.",
      },
      {
        q: "How do I pay?",
        a: "Cash on Delivery is available right now — pay nothing while ordering, and hand the cash to the delivery agent when the product arrives. Online payment is coming soon.",
      },
      {
        q: "How many days does delivery take?",
        a: "3–6 working days for most PIN codes. We call you with an update as soon as the order is confirmed.",
      },
      {
        q: "What if we don't like it?",
        a: "You can return it within 7 days. The product should be in its original condition. Tell us by phone or WhatsApp and we will arrange the pickup.",
      },
      {
        q: "How long is the warranty?",
        a: "12 months — manufacturing defects and electronics problems are covered.",
      },
    ],
    variants: [
      { label: "Classic Black", labelHi: "क्लासिक ब्लैक", sku: "GDS-BLK", note: "Our most popular finish", noteHi: "सबसे ज़्यादा पसंद किया जाने वाला", priceDiff: 0, stock: 40 },
      { label: "Royal Maroon", labelHi: "रॉयल मैरून", sku: "GDS-MRN", note: "Warm premium finish", noteHi: "गर्म प्रीमियम फ़िनिश", priceDiff: 0, stock: 25 },
      { label: "Steel Grey", labelHi: "स्टील ग्रे", sku: "GDS-GRY", note: "Matte metallic look", noteHi: "मैट मेटैलिक लुक", priceDiff: 0, stock: 18 },
      { label: "Pearl White", labelHi: "पर्ल व्हाइट", sku: "GDS-WHT", note: "Limited edition", noteHi: "लिमिटेड एडिशन", priceDiff: 200, stock: 8 },
    ],
    warrantyMonths: 12,
    returnDays: 7,
    isActive: true,
    inStock: true,

    /* ---------- हिंदी सामग्री ---------- */
    hi: {
      name: "Gajju Digital Stick",
      tagline: "हर क़दम पर भरोसा",
      shortDescription:
        "बुज़ुर्गों के लिए बनाई गई स्मार्ट वॉकिंग स्टिक — एलईडी टॉर्च, एसओएस अलार्म, फिसलन-रोधी आधार और समायोज्य ऊँचाई के साथ। ताकि चलने का आत्मविश्वास कभी कम न हो।",
      description: [
        "Gajju Digital Stick सिर्फ़ एक सहारा नहीं — यह आपके माता-पिता की आज़ादी है। उम्र के साथ चलना मुश्किल हो जाता है, लेकिन सही सहारा मिले तो हर क़दम फिर से आसान बन जाता है।",
        "एयरक्राफ़्ट-ग्रेड एल्युमिनियम से बनी यह छड़ी हल्की भी है और 120 किलो तक का वज़न सँभाल लेती है। रात में रास्ता दिखाने के लिए बिल्ट-इन एलईडी टॉर्च, और किसी भी आपात स्थिति में एक बटन दबाते ही तेज़ एसओएस अलार्म बजता है जो 100 मीटर तक सुनाई देता है।",
        "फिसलन-रोधी रबर आधार गीले और ऊबड़-खाबड़, दोनों तरह के फ़र्श पर पकड़ बनाए रखता है। ऊँचाई 6 स्तरों में समायोजित होती है, इसलिए हर क़द के लिए एकदम सही फ़िट।",
      ],
      highlights: [
        "बिल्ट-इन एलईडी टॉर्च — रात में साफ़ रास्ता",
        "एसओएस आपातकालीन अलार्म — 100 मीटर तक सुनाई देता है",
        "फिसलन-रोधी रबर आधार — गीले फ़र्श पर भी मज़बूत पकड़",
        "6 स्तरों में समायोज्य ऊँचाई — हर क़द के लिए सही",
        "केवल 480 ग्राम — उठाने में आसान",
        "120 किलो तक वज़न सहने की क्षमता",
      ],
      features: [
        {
          icon: "flashlight",
          title: "एलईडी टॉर्च",
          text: "हैंडल पर लगी तेज़ एलईडी रात को शौचालय जाते समय या बाहर टहलते समय रास्ता साफ़ दिखाती है।",
        },
        {
          icon: "siren",
          title: "एसओएस अलार्म",
          text: "एक बटन दबाकर 100 मीटर तक सुनाई देने वाला अलार्म — गिर जाने या तबीयत बिगड़ने पर तुरंत मदद बुलाएँ।",
        },
        {
          icon: "shield",
          title: "फिसलन-रोधी आधार",
          text: "चौड़ा रबर आधार गीले बाथरूम, संगमरमर और कच्चे रास्ते — हर जगह मज़बूत पकड़ बनाता है।",
        },
        {
          icon: "ruler",
          title: "समायोज्य ऊँचाई",
          text: "76 सेमी से 96 सेमी तक 6 स्तर — एक बटन से ऊँचाई सेट करें, बिना किसी औज़ार के।",
        },
        {
          icon: "feather",
          title: "हल्की और मज़बूत",
          text: "एयरक्राफ़्ट-ग्रेड एल्युमिनियम — केवल 480 ग्राम, फिर भी 120 किलो तक का भार आराम से सँभालती है।",
        },
        {
          icon: "battery",
          title: "लंबी बैटरी",
          text: "एक बार चार्ज करें, 20 दिन तक चलें। यूएसबी-सी से चार्जिंग — वही चार्जर जो ज़्यादातर फ़ोन में आता है।",
        },
      ],
      specs: [
        { label: "सामग्री", value: "एयरक्राफ़्ट-ग्रेड एल्युमिनियम मिश्र धातु" },
        { label: "वज़न", value: "480 ग्राम" },
        { label: "ऊँचाई", value: "76 सेमी – 96 सेमी (6 स्तर)" },
        { label: "अधिकतम भार", value: "120 किलोग्राम" },
        { label: "टॉर्च", value: "3W एलईडी, लगभग 60 घंटे" },
        { label: "अलार्म", value: "110 डेसिबल तक, 100 मीटर की सीमा" },
        { label: "बैटरी", value: "1200 एमएएच, यूएसबी-सी चार्जिंग" },
        { label: "बैकअप", value: "एक चार्ज में 20 दिन तक" },
        { label: "वारंटी", value: "12 महीने" },
        { label: "डिब्बे में", value: "छड़ी, यूएसबी-सी केबल, गाइड (हिंदी + अंग्रेज़ी)" },
      ],
      faqs: [
        {
          q: "क्या यह छड़ी भारी होती है?",
          a: "बिलकुल नहीं। यह केवल 480 ग्राम की है — एक बड़े मोबाइल फ़ोन से थोड़ी ही ज़्यादा। बुज़ुर्ग इसे दिन भर आराम से इस्तेमाल कर सकते हैं।",
        },
        {
          q: "ऊँचाई कैसे समायोजित करें?",
          a: "छड़ी पर एक पुश-बटन लॉक है। बटन दबाएँ, छड़ी को मनचाही ऊँचाई पर सेट करें, बटन छोड़ दें — लॉक हो जाएगी। किसी औज़ार की ज़रूरत नहीं।",
        },
        {
          q: "एसओएस अलार्म कैसे काम करता है?",
          a: "हैंडल पर लाल रंग का बटन है। उसे 2 सेकंड दबाए रखने पर तेज़ अलार्म बजना शुरू हो जाता है, जो लगभग 100 मीटर तक सुनाई देता है। दोबारा दबाने पर बंद हो जाता है।",
        },
        {
          q: "एक चार्ज कितने दिन चलता है?",
          a: "सामान्य उपयोग में एक चार्ज 15–20 दिन चलता है। यह यूएसबी-सी केबल से चार्ज होती है — वही केबल जो ज़्यादातर नए फ़ोन में आती है।",
        },
        {
          q: "भुगतान कैसे करना है?",
          a: "अभी कैश ऑन डिलीवरी उपलब्ध है — ऑर्डर करते समय कुछ नहीं देना, सामान मिलने पर डिलीवरी एजेंट को नक़द भुगतान करें। ऑनलाइन भुगतान जल्द आ रहा है।",
        },
        {
          q: "डिलीवरी कितने दिन में आएगी?",
          a: "ज़्यादातर पिन कोड पर 3–6 कार्य दिवस। ऑर्डर की पुष्टि होते ही हम आपको फ़ोन पर जानकारी देते हैं।",
        },
        {
          q: "अगर पसंद न आए तो?",
          a: "7 दिन के भीतर वापस कर सकते हैं। उत्पाद मूल स्थिति में होना चाहिए। हमें फ़ोन या व्हाट्सऐप पर बताएँ, हम पिकअप की व्यवस्था कर देंगे।",
        },
        {
          q: "वारंटी कितनी है?",
          a: "12 महीने की वारंटी — निर्माण दोष या इलेक्ट्रॉनिक्स की समस्या इसमें शामिल है।",
        },
      ],
    },
  };

  if (!product) {
    product = await Product.create(data);
    console.log("\u2713 Product created: Gajju Digital Stick (English + Hindi)");
  } else {
    Object.assign(product, data);
    await product.save();
    console.log("\u2022 Product updated");
  }

  /* ---------- SAMPLE REVIEWS ---------- */
  const existing = await Review.countDocuments({});
  if (existing === 0) {
    await Review.insertMany(
      [
        {
          name: "Rakesh Sharma", city: "Jaipur", rating: 5,
          title: "The best gift for my father",
          body: "My father is 72. He used to be afraid of walking. Now he goes to the park himself every morning. The torch is very useful at night. The quality came out better than I expected.",
          titleHi: "पिताजी के लिए सबसे अच्छा उपहार",
          bodyHi: "पिताजी 72 के हैं, पहले चलने में डर लगता था। अब वे ख़ुद सुबह पार्क तक जाते हैं। टॉर्च वाली ख़ूबी रात में बहुत काम आती है। गुणवत्ता उम्मीद से अच्छी निकली।",
          isApproved: true, isFeatured: true,
        },
        {
          name: "Sunita Verma", city: "Lucknow", rating: 5,
          title: "The SOS button gave us peace of mind",
          body: "My mother is home alone during the day. Knowing the SOS alarm is there keeps us at ease. She slipped in the bathroom once, sounded the alarm, and the neighbours came at once.",
          titleHi: "एसओएस बटन ने भरोसा दिया",
          bodyHi: "माँ घर पर दिन में अकेली होती हैं। एसओएस अलार्म होने से हमें तसल्ली रहती है। एक बार बाथरूम में फिसली थीं, अलार्म बजाया और पड़ोसी तुरंत आ गए।",
          isApproved: true, isFeatured: true,
        },
        {
          name: "Mohan Lal Gupta", city: "Indore", rating: 4,
          title: "Strong and light",
          body: "I am 75. The stick is light so my hand does not tire. I set the height to suit me. If only the torch were a little brighter, I would give it 5 stars.",
          titleHi: "मज़बूत और हल्की",
          bodyHi: "मैं 75 साल का हूँ। छड़ी हल्की है इसलिए हाथ नहीं थकता। ऊँचाई अपने हिसाब से सेट कर ली। बस टॉर्च थोड़ी और तेज़ होती तो 5 स्टार देता।",
          isApproved: true,
        },
        {
          name: "Priya Nair", city: "Kochi", rating: 5,
          title: "Cash on Delivery built the trust",
          body: "I was hesitant about ordering online, but since it was COD I went ahead. Delivery arrived in 4 days and the packing was good. My grandmother loves it.",
          titleHi: "कैश ऑन डिलीवरी की वजह से भरोसा हुआ",
          bodyHi: "ऑनलाइन ऑर्डर करने में झिझक थी, पर कैश ऑन डिलीवरी था तो मँगवा ली। डिलीवरी 4 दिन में आ गई, पैकिंग अच्छी थी। दादी को बहुत पसंद आई।",
          isApproved: true,
        },
        {
          name: "Amarjeet Singh", city: "Ludhiana", rating: 5,
          title: "Excellent customer support",
          body: "I was confused about adjusting the height. I messaged on WhatsApp and they sent a video within 10 minutes. I did not expect support like this.",
          titleHi: "ग्राहक सहायता बहुत अच्छी",
          bodyHi: "ऊँचाई समायोजित करने में उलझन थी, व्हाट्सऐप पर संदेश भेजा तो 10 मिनट में वीडियो भेज दी। ऐसी सहायता की उम्मीद नहीं थी।",
          isApproved: true,
        },
        {
          name: "Geeta Devi", city: "Patna", rating: 4,
          title: "A good product",
          body: "It does not slip even in the rain. The base is quite strong. I bought them for all the elders at home.",
          titleHi: "अच्छी चीज़ है",
          bodyHi: "बारिश में भी फिसलती नहीं है। आधार काफ़ी मज़बूत है। घर के सभी बुज़ुर्गों के लिए ले ली।",
          isApproved: true,
        },
      ].map((r) => ({ ...r, product: product._id }))
    );
    console.log("\u2713 6 sample reviews added in both languages (edit or remove them from the admin panel)");
  } else {
    console.log(`\u2022 ${existing} reviews already exist`);
  }

  console.log(`
  ===========================================================
   SEED COMPLETE ✓

   Admin panel : http://localhost:5173/admin/login
   Email       : ${email}
   Password    : ${password}

   Please change the password after your first login.
  ===========================================================
`);

}

/* CLI wrapper: `npm run seed` */
const isCli = process.argv[1] && process.argv[1].endsWith("seed.js");
if (isCli) {
  connectDB()
    .then(seedData)
    .then(async () => {
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((e) => {
      console.error("Seed failed:", e);
      process.exit(1);
    });
}
