/**
 * Database se aaye content ko chuni hui bhasha mein badalta hai.
 * Hindi field khaali ho to English wala hi dikhta hai —
 * isliye adhuri translation se bhi site kabhi khaali nahi dikhti.
 */

const pick = (hiVal, enVal) => {
  if (Array.isArray(hiVal)) return hiVal.length ? hiVal : enVal;
  if (typeof hiVal === "string") return hiVal.trim() ? hiVal : enVal;
  return hiVal ?? enVal;
};

export function localizeProduct(product, lang) {
  if (!product) return product;
  const variants = (product.variants || []).map((v) => ({
    ...v,
    label: lang === "hi" ? pick(v.labelHi, v.label) : v.label,
    note: lang === "hi" ? pick(v.noteHi, v.note) : v.note,
  }));

  const images = (product.images || []).map((im) => ({
    ...im,
    alt: lang === "hi" ? pick(im.altHi, im.alt) : im.alt,
  }));

  if (lang !== "hi") return { ...product, variants, images };

  const hi = product.hi || {};
  return {
    ...product,
    variants,
    images,
    name: pick(hi.name, product.name),
    tagline: pick(hi.tagline, product.tagline),
    shortDescription: pick(hi.shortDescription, product.shortDescription),
    description: pick(hi.description, product.description),
    highlights: pick(hi.highlights, product.highlights),
    features: pick(hi.features, product.features),
    specs: pick(hi.specs, product.specs),
    faqs: pick(hi.faqs, product.faqs),
  };
}

export function localizeSettings(settings, lang) {
  if (!settings) return settings;
  if (lang !== "hi") return settings;
  return {
    ...settings,
    announcement: pick(settings.announcementHi, settings.announcement),
  };
}

export function localizeReviews(reviews, lang) {
  if (!reviews?.length || lang !== "hi") return reviews;
  return reviews.map((r) => ({
    ...r,
    title: pick(r.titleHi, r.title),
    body: pick(r.bodyHi, r.body),
    reply: r.reply ? { ...r.reply, text: pick(r.reply.textHi, r.reply.text) } : r.reply,
  }));
}
