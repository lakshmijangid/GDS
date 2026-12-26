/**
 * Server ke saare user-facing messages — English (default) + Hindi.
 * Client `X-Lang: hi` header bhejta hai to Hindi message jaata hai.
 */
const MESSAGES = {
  // --- generic ---
  serverError: {
    en: "Something went wrong, please try again in a moment",
    hi: "कुछ गड़बड़ हो गई, कृपया थोड़ी देर बाद कोशिश करें",
  },
  notFound: { en: "Not found", hi: "नहीं मिला" },
  formInvalid: { en: "Please check the form", hi: "कृपया फ़ॉर्म जाँचें" },
  fieldRequired: { en: "This field is required", hi: "यह फ़ील्ड आवश्यक है" },
  duplicate: { en: "This entry already exists", hi: "यह प्रविष्टि पहले से मौजूद है" },
  badId: { en: "Invalid ID", hi: "ग़लत आईडी" },
  tooMany: {
    en: "Too many requests. Please wait a little.",
    hi: "बहुत अधिक अनुरोध। कृपया थोड़ा रुकें।",
  },

  // --- validation ---
  badPhone: {
    en: "Enter a valid 10-digit mobile number",
    hi: "10 अंकों का सही मोबाइल नंबर लिखें",
  },
  badAltPhone: { en: "The alternate number is not valid", hi: "वैकल्पिक नंबर सही नहीं है" },
  badEmail: { en: "The email is not valid", hi: "ईमेल सही नहीं है" },
  badPincode: { en: "Enter a valid 6-digit PIN code", hi: "6 अंकों का सही पिन कोड लिखें" },
  nameAndPhone: { en: "Name and phone are required", hi: "नाम और फ़ोन आवश्यक हैं" },
  fillRequired: {
    en: "Please fill in all the required fields",
    hi: "कृपया सभी आवश्यक फ़ील्ड भरें",
  },
  badRating: { en: "Rating must be between 1 and 5", hi: "रेटिंग 1 से 5 के बीच होनी चाहिए" },
  reviewFieldsRequired: {
    en: "Name, rating and review text are required",
    hi: "नाम, रेटिंग और समीक्षा आवश्यक हैं",
  },

  // --- orders ---
  productUnavailable: {
    en: "This product is not available right now",
    hi: "यह उत्पाद अभी उपलब्ध नहीं है",
  },
  outOfStock: { en: "This product is out of stock", hi: "यह उत्पाद अभी स्टॉक में नहीं है" },
  notServiceable: {
    en: "We do not deliver to this PIN code yet",
    hi: "इस पिन कोड पर अभी डिलीवरी उपलब्ध नहीं है",
  },
  notServiceableShort: { en: "Not serviceable", hi: "डिलीवरी नहीं है" },
  pickVariant: { en: "Please select a variant", hi: "कृपया एक वेरिएंट चुनें" },
  variantOutOfStock: {
    en: '"{label}" is out of stock',
    hi: '"{label}" अभी स्टॉक में नहीं है',
  },
  variantLowStock: {
    en: 'Only {n} left of "{label}"',
    hi: '"{label}" के केवल {n} पीस बचे हैं',
  },
  lowStockShort: { en: "Not enough stock", hi: "स्टॉक कम है" },
  orderPlaced: { en: "We have your order!", hi: "आपका ऑर्डर मिल गया!" },
  orderNotFound: {
    en: "No order found for this order number and phone",
    hi: "इस ऑर्डर नंबर और फ़ोन से कोई ऑर्डर नहीं मिला",
  },
  trackFields: {
    en: "Please enter both the order number and the phone number",
    hi: "कृपया ऑर्डर नंबर और फ़ोन नंबर दोनों लिखें",
  },
  orderNotFoundShort: { en: "Order not found", hi: "ऑर्डर नहीं मिला" },
  orderUpdated: { en: "Order updated", hi: "ऑर्डर अपडेट हो गया" },
  badStatus: { en: "Invalid status", hi: "ग़लत स्थिति" },

  // --- reviews / enquiries ---
  reviewThanks: {
    en: "Thank you! Your review will appear on the site after we check it.",
    hi: "धन्यवाद! जाँच के बाद आपकी समीक्षा साइट पर दिखाई देगी।",
  },
  reviewAdded: { en: "Review added", hi: "समीक्षा जोड़ दी गई" },
  reviewUpdated: { en: "Review updated", hi: "समीक्षा अपडेट हो गई" },
  reviewDeleted: { en: "Review deleted", hi: "समीक्षा हटा दी गई" },
  reviewNotFound: { en: "Review not found", hi: "समीक्षा नहीं मिली" },
  enquiryThanks: {
    en: "Got it! We will call you shortly.",
    hi: "मिल गया! हम जल्द ही आपको कॉल करेंगे।",
  },
  enquiryNotFound: { en: "Enquiry not found", hi: "पूछताछ नहीं मिली" },

  // --- review ecosystem ---
  reviewPending: {
    en: "Thank you! Your review will appear on the site after we check it.",
    hi: "धन्यवाद! जाँच के बाद आपकी समीक्षा साइट पर दिखाई देगी।",
  },
  reviewLive: {
    en: "Thank you! Your review is now live on the site.",
    hi: "धन्यवाद! आपकी समीक्षा अब साइट पर दिख रही है।",
  },
  reviewBodyShort: {
    en: "Please write at least 10 characters",
    hi: "कृपया कम से कम 10 अक्षर लिखें",
  },
  orderNotDelivered: {
    en: "You can write a review once the order is delivered",
    hi: "ऑर्डर डिलीवर होने के बाद आप समीक्षा लिख सकते हैं",
  },
  orderAlreadyReviewed: {
    en: "A review has already been written for this order",
    hi: "इस ऑर्डर के लिए समीक्षा पहले ही लिखी जा चुकी है",
  },
  orderVerified: {
    en: "Order verified — you are a verified buyer",
    hi: "ऑर्डर जाँच लिया गया — आप सत्यापित ख़रीदार हैं",
  },
  reviewTokenBad: {
    en: "This verification has expired. Please check your order number again.",
    hi: "यह जाँच समाप्त हो गई है। कृपया अपना ऑर्डर नंबर दोबारा जाँचें।",
  },
  thanksForVote: { en: "Thanks for the feedback", hi: "प्रतिक्रिया के लिए धन्यवाद" },
  alreadyVoted: { en: "You have already voted on this review", hi: "आप इस समीक्षा पर पहले ही वोट कर चुके हैं" },
  reviewReported: {
    en: "Reported. We will take a look.",
    hi: "रिपोर्ट मिल गई। हम देख लेंगे।",
  },
  replySaved: { en: "Reply saved", hi: "जवाब सेव हो गया" },

  // --- image uploads ---
  uploadsOff: {
    en: "Image uploads are not set up yet. Add the Cloudinary keys on the server.",
    hi: "इमेज अपलोड अभी चालू नहीं है। सर्वर पर Cloudinary की keys डालें।",
  },
  noFiles: { en: "No image was selected", hi: "कोई इमेज नहीं चुनी गई" },
  badImageType: {
    en: "Only JPG, PNG, WebP, AVIF or HEIC images are allowed",
    hi: "केवल JPG, PNG, WebP, AVIF या HEIC इमेज चलेंगी",
  },
  imageTooBig: {
    en: "Each image must be under {mb} MB",
    hi: "हर इमेज {mb} MB से छोटी होनी चाहिए",
  },
  tooManyImages: { en: "Too many images at once", hi: "एक साथ बहुत ज़्यादा इमेज" },
  uploadFailed: {
    en: "The image could not be uploaded. Please try again.",
    hi: "इमेज अपलोड नहीं हो सकी। कृपया दोबारा कोशिश करें।",
  },
  uploadDone: { en: "Uploaded", hi: "अपलोड हो गई" },
  imageDeleted: { en: "Image deleted", hi: "इमेज हटा दी गई" },
  deleted: { en: "Deleted", hi: "हटा दिया गया" },
  updated: { en: "Updated", hi: "अपडेट हो गया" },

  // --- product / settings ---
  productNotFound: { en: "Product not found", hi: "उत्पाद नहीं मिला" },
  productSaved: { en: "Product saved", hi: "उत्पाद सहेज दिया गया" },
  settingsSaved: { en: "Settings saved", hi: "सेटिंग्स सहेज दी गईं" },
  noLiveProduct: { en: "No product is live right now", hi: "अभी कोई उत्पाद लाइव नहीं है" },

  // --- delivery check ---
  deliveryAvailable: {
    en: "Delivery available — in about {from}–{to} days",
    hi: "डिलीवरी उपलब्ध है — लगभग {from}–{to} दिन में",
  },

  // --- auth ---
  loginRequired: { en: "Please log in", hi: "कृपया लॉग इन करें" },
  accountNotFound: { en: "Account not found", hi: "खाता नहीं मिला" },
  sessionExpired: {
    en: "Your session has expired, please log in again",
    hi: "आपका सत्र समाप्त हो गया, कृपया दोबारा लॉग इन करें",
  },
  badCredentials: { en: "Email or password is wrong", hi: "ईमेल या पासवर्ड ग़लत है" },
  emailAndPassword: {
    en: "Please enter both email and password",
    hi: "कृपया ईमेल और पासवर्ड दोनों लिखें",
  },
  tooManyLogins: {
    en: "Too many login attempts. Try again in 10 minutes.",
    hi: "बहुत अधिक लॉग इन प्रयास। 10 मिनट बाद कोशिश करें।",
  },
  bothPasswords: { en: "Please enter both passwords", hi: "कृपया दोनों पासवर्ड लिखें" },
  passwordShort: {
    en: "The new password must be at least 8 characters",
    hi: "नया पासवर्ड कम से कम 8 अक्षरों का होना चाहिए",
  },
  wrongCurrentPassword: {
    en: "The current password is wrong",
    hi: "पुराना पासवर्ड ग़लत है",
  },
  passwordChanged: { en: "Password changed", hi: "पासवर्ड बदल दिया गया" },
};

export const SUPPORTED_LANGS = ["en", "hi"];

/** Request se bhasha nikaalein — default English. */
export function langOf(req) {
  const header = String(req?.headers?.["x-lang"] || "").toLowerCase();
  if (SUPPORTED_LANGS.includes(header)) return header;
  const accept = String(req?.headers?.["accept-language"] || "").toLowerCase();
  if (accept.startsWith("hi")) return "hi";
  return "en";
}

/** Message code ko text mein badlein. */
export function msg(code, lang = "en", vars) {
  const entry = MESSAGES[code];
  if (!entry) return code;
  let text = entry[lang] || entry.en;
  if (vars) {
    text = text.replace(/\{(\w+)\}/g, (m, k) =>
      vars[k] !== undefined ? String(vars[k]) : m
    );
  }
  return text;
}

export default MESSAGES;
