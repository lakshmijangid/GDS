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
  - 1 product (GAJUU Digital Stick) with variants, in English and Hindi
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
  s.brandName = "GAJUU Digital Stick";
  s.announcement =
    "Tested by 50+ users · INSPIRE Award — district, state and national level · Cash on Delivery across India";
  s.announcementHi =
    "50+ लोगों द्वारा परखा गया · INSPIRE Award — ज़िला, राज्य व राष्ट्रीय स्तर · पूरे भारत में कैश ऑन डिलीवरी";
  s.phone = "9929485161";
  s.whatsapp = "9929485161";
  s.email = "sgajanand895@gmail.com";
  s.addressText = "Gajju Research Tech, Jaisangsar, Churu, Rajasthan";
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
    name: "GAJUU Digital Stick",
    tagline: "Support, confidence and independence at every step",
    price: 2000,
    mrp: 3000,
    shortDescription:
      "A multifunctional walking stick built for elders — with a folding seat, rechargeable LED light, reflective strip, Bluetooth speaker and phone charging. Support while you walk, and the things you need along the way.",
    description: [
      "The idea was born on a bus journey. An elderly man was carrying an ordinary walking stick, but there was nowhere for him to sit. \u201cI gave him my seat today \u2014 but who will give him one tomorrow?\u201d That question became the GAJUU Digital Stick.",
      "A folding seat came first. Research and development then added a rechargeable LED light, a reflective strip for night-time visibility, a Bluetooth speaker and phone charging \u2014 about 60 prototypes in all before the first final version on 20 October 2025.",
      "The body is aluminium and the whole stick weighs about 850\u2013900 grams, so it folds up and travels easily. More than 50 people have used and tested it, and it has been shown to the district collector and presented at the district-level INSPIRE Award exhibition.",
    ],
    images: [
      { url: "/images/product-1.svg", alt: "GAJUU Digital Stick \u2014 full view" },
      { url: "/images/product-2.svg", alt: "Folding seat" },
      { url: "/images/product-3.svg", alt: "LED light and reflective strip" },
      { url: "/images/product-4.svg", alt: "Folded, ready to carry" },
    ],
    videoUrl: "",
    highlights: [
      "Folding seat \u2014 sit and rest wherever you are",
      "Rechargeable LED light for night and low light",
      "Reflective / radium strip \u2014 seen from a distance on the road",
      "Bluetooth speaker for music and audio",
      "Phone charging while you are out",
      "Aluminium body \u2014 about 850\u2013900 grams",
      "Folds compact, easy to carry along",
    ],
    features: [
      { icon: "seat", title: "Folding Seat",
        text: "Open the seat and rest whenever you need to, right where you are \u2014 no bench required." },
      { icon: "light", title: "Rechargeable LED Light",
        text: "Lights the path at night and in low light, and charges again in minutes." },
      { icon: "reflective", title: "Reflective / Radium Strip",
        text: "Makes the user easy to spot from a distance on the road after dark." },
      { icon: "speaker", title: "Bluetooth Speaker",
        text: "Play music or audio straight from the stick while walking or resting." },
      { icon: "charging", title: "Phone Charging",
        text: "Keep a phone charged while out of the house \u2014 useful on long trips." },
      { icon: "aluminium", title: "Aluminium Body",
        text: "A light frame at about 850\u2013900 grams, built to be carried every day." },
      { icon: "portable", title: "Compact and Portable",
        text: "Folds down easily so it fits in a bus, a car or beside a chair." },
      { icon: "mobility", title: "Mobility Support",
        text: "Steady, everyday walking support \u2014 the job a good stick must do first." },
    ],
    specs: [
      { label: "Total weight", value: "About 850\u2013900 grams" },
      { label: "Body", value: "Aluminium" },
      { label: "Folding seat", value: "Plastic (PP), 10\u201312 inch" },
      { label: "Light", value: "Rechargeable LED" },
      { label: "Charging time", value: "18\u201320 minutes" },
      { label: "Use per charge", value: "About 7 days" },
      { label: "Visibility", value: "Reflective / radium strip" },
      { label: "Audio", value: "Bluetooth speaker" },
      { label: "Phone charging", value: "USB output" },
      { label: "Made in", value: "Churu, Rajasthan, India" },
    ],
    faqs: [
      { q: "Is there really a seat in the stick?",
        a: "Yes. A folding seat opens out of the stick so the user can sit down and rest anywhere \u2014 at a bus stop, in a queue or on a walk. The seat is PP plastic, 10\u201312 inch wide." },
      { q: "How heavy is it?",
        a: "About 850\u2013900 grams. The body is aluminium, so it stays light enough to carry every day even with the seat and electronics built in." },
      { q: "How long does charging take and how long does it last?",
        a: "Charging takes about 18\u201320 minutes, and one charge lasts around 7 days in normal use. These are the figures from our own testing." },
      { q: "Can it really play music?",
        a: "Yes. A Bluetooth speaker is built into the stick, so a phone can be paired to play music or audio while walking or resting." },
      { q: "Can it charge a phone?",
        a: "Yes. The stick has a USB output, so a phone can be charged from it while out of the house." },
      { q: "Is it safe to use at night?",
        a: "The rechargeable LED light shows the path ahead, and the reflective / radium strip makes the user visible to traffic from a distance." },
      { q: "How do I pay?",
        a: "Cash on Delivery is available right now \u2014 pay nothing while ordering, and hand the cash to the delivery agent when the product arrives. Online payment is coming soon." },
      { q: "How many days does delivery take?",
        a: "3\u20136 working days for most PIN codes. We call you to confirm as soon as the order comes in." },
    ],
    variants: [
      { label: "Standard \u2014 Aluminium", labelHi: "स्टैंडर्ड \u2014 एल्युमिनियम",
        sku: "GAJUU-STD", note: "Folding seat, LED light, speaker and phone charging",
        noteHi: "फ़ोल्डिंग सीट, एलईडी लाइट, स्पीकर और फ़ोन चार्जिंग",
        priceDiff: 0, stock: 60 },
    ],
    warrantyMonths: 12,
    returnDays: 7,
    isActive: true,
    inStock: true,

    /* ---------- हिंदी सामग्री ---------- */
    hi: {
      name: "GAJUU Digital Stick",
      tagline: "हर कदम पर सहारा, विश्वास और आत्मनिर्भरता",
      shortDescription:
        "बुज़ुर्गों के लिए बनी multifunctional वॉकिंग स्टिक — फ़ोल्डिंग सीट, रिचार्जेबल एलईडी लाइट, रिफ़्लेक्टिव स्ट्रिप, ब्लूटूथ स्पीकर और फ़ोन चार्जिंग के साथ। चलने का सहारा, और साथ में ज़रूरत की सुविधाएँ।",
      description: [
        "यह विचार एक बस यात्रा में जन्मा। एक बुज़ुर्ग के पास साधारण वॉकिंग स्टिक थी, लेकिन उन्हें बैठने की जगह नहीं मिल रही थी। “आज तो मैंने उन्हें सीट दे दी, लेकिन आगे कौन देगा?” — इसी सवाल से GAJUU Digital Stick बनी।",
        "सबसे पहले छड़ी में फ़ोल्डिंग सीट जोड़ी गई। फिर research और development के बाद रिचार्जेबल एलईडी लाइट, रात में दिखने के लिए रिफ़्लेक्टिव स्ट्रिप, ब्लूटूथ स्पीकर और फ़ोन चार्जिंग भी जुड़ीं — लगभग 60 प्रोटोटाइप बनाने के बाद 20 अक्टूबर 2025 को पहला final prototype तैयार हुआ।",
        "ढाँचा एल्युमिनियम का है और पूरी छड़ी का वज़न लगभग 850–900 ग्राम, इसलिए यह आसानी से मुड़कर साथ चली जाती है। 50 से ज़्यादा लोग इसे इस्तेमाल करके जाँच चुके हैं, और इसे ज़िला कलेक्टर के सामने तथा ज़िला स्तरीय INSPIRE Award प्रदर्शनी में प्रस्तुत किया जा चुका है।",
      ],
      highlights: [
        "फ़ोल्डिंग सीट — जहाँ हैं वहीं बैठकर आराम",
        "रात और कम रोशनी के लिए रिचार्जेबल एलईडी लाइट",
        "रिफ़्लेक्टिव / रेडियम स्ट्रिप — सड़क पर दूर से पहचान",
        "संगीत और ऑडियो के लिए ब्लूटूथ स्पीकर",
        "बाहर रहते हुए भी फ़ोन चार्जिंग",
        "एल्युमिनियम बॉडी — लगभग 850–900 ग्राम",
        "मुड़कर छोटी हो जाती है, साथ ले जाना आसान",
      ],
      features: [
        { icon: "seat", title: "फ़ोल्डिंग सीट",
          text: "सीट खोलिए और जहाँ हैं वहीं बैठकर आराम कीजिए — बेंच ढूँढ़ने की ज़रूरत नहीं।" },
        { icon: "light", title: "रिचार्जेबल एलईडी लाइट",
          text: "रात और कम रोशनी में रास्ता दिखाती है, और कुछ ही मिनटों में फिर चार्ज हो जाती है।" },
        { icon: "reflective", title: "रिफ़्लेक्टिव / रेडियम स्ट्रिप",
          text: "अँधेरे के बाद सड़क पर उपयोगकर्ता दूर से ही नज़र आ जाते हैं।" },
        { icon: "speaker", title: "ब्लूटूथ स्पीकर",
          text: "चलते हुए या बैठकर, छड़ी से ही संगीत या ऑडियो सुन सकते हैं।" },
        { icon: "charging", title: "फ़ोन चार्जिंग",
          text: "घर से बाहर रहते हुए भी फ़ोन चार्ज रखें — लंबी यात्रा में बहुत काम आता है।" },
        { icon: "aluminium", title: "एल्युमिनियम बॉडी",
          text: "लगभग 850–900 ग्राम का हल्का ढाँचा, रोज़ साथ ले जाने के लिए बना।" },
        { icon: "portable", title: "कॉम्पैक्ट और पोर्टेबल",
          text: "आसानी से मुड़ जाती है — बस, गाड़ी या कुर्सी के पास आराम से रखी जा सकती है।" },
        { icon: "mobility", title: "चलने का सहारा",
          text: "रोज़मर्रा का मज़बूत सहारा — जो काम एक अच्छी छड़ी को सबसे पहले करना चाहिए।" },
      ],
      specs: [
        { label: "कुल वज़न", value: "लगभग 850–900 ग्राम" },
        { label: "बॉडी", value: "एल्युमिनियम" },
        { label: "फ़ोल्डिंग सीट", value: "प्लास्टिक (PP), 10–12 इंच" },
        { label: "लाइट", value: "रिचार्जेबल एलईडी" },
        { label: "चार्जिंग समय", value: "18–20 मिनट" },
        { label: "एक चार्ज में उपयोग", value: "लगभग 7 दिन" },
        { label: "दृश्यता", value: "रिफ़्लेक्टिव / रेडियम स्ट्रिप" },
        { label: "ऑडियो", value: "ब्लूटूथ स्पीकर" },
        { label: "फ़ोन चार्जिंग", value: "यूएसबी आउटपुट" },
        { label: "निर्माण", value: "चूरू, राजस्थान, भारत" },
      ],
      faqs: [
        { q: "क्या सच में छड़ी में सीट होती है?",
          a: "जी हाँ। छड़ी में से फ़ोल्डिंग सीट खुलती है, जिस पर कहीं भी बैठकर आराम किया जा सकता है — बस स्टॉप पर, लाइन में या टहलते हुए। सीट PP प्लास्टिक की है, 10–12 इंच चौड़ी।" },
        { q: "इसका वज़न कितना है?",
          a: "लगभग 850–900 ग्राम। बॉडी एल्युमिनियम की है, इसलिए सीट और इलेक्ट्रॉनिक्स के साथ भी यह रोज़ उठाने लायक हल्की रहती है।" },
        { q: "चार्ज होने में कितना समय लगता है और कितना चलती है?",
          a: "चार्ज होने में लगभग 18–20 मिनट लगते हैं, और एक चार्ज सामान्य उपयोग में लगभग 7 दिन चलता है। ये आँकड़े हमारे अपने परीक्षण से हैं।" },
        { q: "क्या इसमें सच में संगीत चलता है?",
          a: "जी हाँ। छड़ी में ब्लूटूथ स्पीकर लगा है, इसलिए फ़ोन जोड़कर चलते या बैठते समय संगीत और ऑडियो सुना जा सकता है।" },
        { q: "क्या इससे फ़ोन चार्ज हो सकता है?",
          a: "जी हाँ। छड़ी में यूएसबी आउटपुट है, जिससे घर से बाहर रहते हुए भी फ़ोन चार्ज किया जा सकता है।" },
        { q: "क्या रात में इस्तेमाल करना सुरक्षित है?",
          a: "रिचार्जेबल एलईडी लाइट आगे का रास्ता दिखाती है, और रिफ़्लेक्टिव / रेडियम स्ट्रिप से उपयोगकर्ता दूर से ही वाहनों को नज़र आ जाते हैं।" },
        { q: "भुगतान कैसे करना है?",
          a: "अभी कैश ऑन डिलीवरी उपलब्ध है — ऑर्डर करते समय कुछ नहीं देना, सामान मिलने पर डिलीवरी एजेंट को नक़द भुगतान करें। ऑनलाइन भुगतान जल्द आ रहा है।" },
        { q: "डिलीवरी कितने दिन में आएगी?",
          a: "ज़्यादातर पिन कोड पर 3–6 कार्य दिवस। ऑर्डर आते ही हम पुष्टि के लिए आपको फ़ोन करते हैं।" },
      ],
    },
  };

  if (!product) {
    product = await Product.create(data);
    console.log("\u2713 Product created: GAJUU Digital Stick (English + Hindi)");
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
          name: "Verified user",
          city: "Churu, Rajasthan",
          rating: 5,
          title: "No longer dependent on others",
          body: "Now I don't have to depend on someone everywhere I go.",
          titleHi: "अब किसी पर निर्भर नहीं",
          bodyHi: "अब मुझे हर जगह किसी पर निर्भर रहने की जरूरत नहीं पड़ती।",
          isApproved: true,
          isFeatured: true,
        },
      ].map((r) => ({ ...r, product: product._id }))
    );
    console.log("\u2713 1 user testimonial added (add real customer reviews from the admin panel)");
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
