import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  PenLine, BadgeCheck, ThumbsUp, Flag, Images, Loader2,
  MessageSquareQuote, Filter, ChevronDown, Star, X,
} from "lucide-react";
import Reveal from "./Reveal";
import Stars from "./Stars";
import Lightbox from "./Lightbox";
import WriteReview from "./WriteReview";
import { useSite } from "../context/SiteContext";
import { useLang } from "../context/LanguageContext";
import { api, dayIN } from "../lib/api";
import { useToast } from "./Toast";
import { localizeReviews } from "../i18n/localize";

const PAGE = 6;
const VOTED_KEY = "gds_helpful";

const readVoted = () => {
  try { return new Set(JSON.parse(localStorage.getItem(VOTED_KEY) || "[]")); }
  catch { return new Set(); }
};
const saveVoted = (set) => {
  try { localStorage.setItem(VOTED_KEY, JSON.stringify([...set])); } catch { /* private mode */ }
};

export default function Reviews() {
  const { reviews: initialReviews, reviewSummary, rating } = useSite();
  const { t, lang } = useLang();

  const [summary, setSummary] = useState(
    reviewSummary || { avg: rating?.avg || 0, count: rating?.count || 0, verifiedCount: 0, photoCount: 0, distribution: {} }
  );
  const [rows, setRows] = useState(initialReviews || []);
  const [page, setPage] = useState(1);
  // Pehla page /product se aata hai; uske baad aur reviews hain ya nahi,
  // ye summary ke count se pata chalta hai — warna "Load more" chhupa reh jaata tha.
  const [hasMore, setHasMore] = useState(
    (reviewSummary?.count ?? rating?.count ?? 0) > (initialReviews?.length || 0)
  );
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(reviewSummary?.count ?? rating?.count ?? 0);

  const [sort, setSort] = useState("recent");
  const [starFilter, setStarFilter] = useState(0);
  const [onlyPhotos, setOnlyPhotos] = useState(false);
  const [onlyVerified, setOnlyVerified] = useState(false);

  const [photos, setPhotos] = useState([]);
  const [lightbox, setLightbox] = useState(null);     // { photos, index }
  const [writing, setWriting] = useState(false);
  const firstRun = useRef(true);

  const filtering = starFilter > 0 || onlyPhotos || onlyVerified || sort !== "recent";

  /* ---- list fetch ---- */
  const fetchPage = useCallback(
    async (p, append) => {
      setLoading(true);
      try {
        const res = await api.reviews({
          page: p,
          limit: PAGE,
          sort,
          rating: starFilter || undefined,
          withPhotos: onlyPhotos ? 1 : undefined,
          verified: onlyVerified ? 1 : undefined,
        });
        setRows((prev) => (append ? [...prev, ...res.reviews] : res.reviews));
        setHasMore(res.hasMore);
        setTotal(res.total);
        setPage(p);
        if (res.summary) setSummary(res.summary);
      } catch {
        /* chup-chaap — jo pehle se dikh raha hai wahi rehne do */
      } finally {
        setLoading(false);
      }
    },
    [sort, starFilter, onlyPhotos, onlyVerified]
  );

  /* filter/sort badle to pehla page dobara */
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    fetchPage(1, false);
  }, [fetchPage]);

  /* photo strip */
  useEffect(() => {
    let alive = true;
    api.reviewPhotos(12)
      .then((res) => alive && setPhotos(res.photos || []))
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  /* bhasha badle to jo list memory mein hai wahi translate kar do */
  const shown = useMemo(() => localizeReviews(rows, lang), [rows, lang]);

  const refresh = () => {
    fetchPage(1, false);
    api.reviewPhotos(12).then((res) => setPhotos(res.photos || [])).catch(() => {});
  };

  const clearFilters = () => {
    setStarFilter(0);
    setOnlyPhotos(false);
    setOnlyVerified(false);
    setSort("recent");
  };

  const hasAny = summary.count > 0;

  return (
    <section id="reviews" className="section">
      <div className="container-x">
        <Reveal className="mx-auto mb-8 max-w-2xl text-center sm:mb-12">
          <p className="eyebrow mb-4">{t("reviews.eyebrow")}</p>
          <h2 className="text-[2rem] sm:text-5xl">
            {t("reviews.titleA")} <span className="italic text-gold-deep">{t("reviews.titleB")}</span>
          </h2>
        </Reveal>

        {hasAny ? (
          <>
            <Reveal>
              <RatingSummary
                summary={summary}
                active={starFilter}
                onPick={(n) => setStarFilter((cur) => (cur === n ? 0 : n))}
                onWrite={() => setWriting(true)}
              />
            </Reveal>

            {photos.length > 0 && (
              <Reveal delay={0.06}>
                <PhotoStrip photos={photos} onOpen={(i) => setLightbox({ photos, index: i })} />
              </Reveal>
            )}

            <Reveal delay={0.08}>
              <FilterBar
                sort={sort}
                onSort={setSort}
                starFilter={starFilter}
                onlyPhotos={onlyPhotos}
                onlyVerified={onlyVerified}
                togglePhotos={() => setOnlyPhotos((v) => !v)}
                toggleVerified={() => setOnlyVerified((v) => !v)}
                onClear={clearFilters}
                showClear={filtering}
                total={total}
                summary={summary}
              />
            </Reveal>

            {loading && !shown.length ? (
              <div className="flex justify-center py-16">
                <Loader2 size={22} className="animate-spin text-gold-ui" />
              </div>
            ) : !shown.length ? (
              <div className="rounded-3xl border border-dashed border-fg/15 py-14 text-center">
                <p className="text-fg-muted">{t("reviews.noMatch")}</p>
                <button onClick={clearFilters} className="btn-outline mt-5 !min-h-11 text-sm">
                  {t("reviews.showAll")}
                </button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {shown.map((r, i) => (
                    <ReviewCard
                      key={r._id}
                      review={r}
                      index={i}
                      onPhoto={(idx) =>
                        setLightbox({
                          photos: r.images.map((im) => ({ ...im, name: r.name })),
                          index: idx,
                        })
                      }
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}

            {hasMore && (
              <div className="mt-9 text-center">
                <button
                  onClick={() => fetchPage(page + 1, true)}
                  disabled={loading}
                  className="btn-outline !min-h-12"
                >
                  {loading ? <Loader2 size={17} className="animate-spin" /> : <ChevronDown size={17} />}
                  {t("reviews.loadMore")}
                </button>
              </div>
            )}
          </>
        ) : (
          <Reveal className="mx-auto max-w-md rounded-3xl border border-dashed border-fg/15 px-6 py-12 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gold/10 text-gold-deep">
              <MessageSquareQuote size={24} />
            </span>
            <p className="mt-5 font-display text-xl">{t("reviews.noReviewsYet")}</p>
            <p className="mt-2 text-sm text-fg-muted">{t("reviews.beFirst")}</p>
            <button onClick={() => setWriting(true)} className="btn-gold mt-6">
              <PenLine size={17} /> {t("reviews.writeReview")}
            </button>
          </Reveal>
        )}
      </div>

      <Lightbox
        photos={lightbox?.photos || []}
        index={lightbox?.index || 0}
        onClose={() => setLightbox(null)}
      />
      <WriteReview
        open={writing}
        onClose={() => setWriting(false)}
        onPosted={(res) => res?.approved && refresh()}
      />
    </section>
  );
}

/* ------------------------------------------------------------------ *
 * Rating summary — average + 5→1 bars
 * ------------------------------------------------------------------ */
function RatingSummary({ summary, active, onPick, onWrite }) {
  const { t } = useLang();
  const { avg, count, verifiedCount, photoCount, distribution = {} } = summary;

  return (
    <div className="card grid gap-7 p-6 sm:p-8 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-10">
      {/* average */}
      <div className="text-center md:text-left">
        <p className="font-display text-5xl font-semibold leading-none tabular-nums sm:text-6xl">
          {avg.toFixed(1)}
          <span className="ml-1.5 text-lg font-normal text-fg-muted/60">/ 5</span>
        </p>
        <Stars value={avg} size={18} className="mt-3 justify-center md:justify-start" />
        <p className="mt-2 text-sm text-fg-muted">
          {count === 1 ? t("reviews.basedOnOne") : t("reviews.basedOn", { n: count })}
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-fg-muted/80 md:justify-start">
          {verifiedCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <BadgeCheck size={13} className="text-success" /> {t("reviews.verifiedCount", { n: verifiedCount })}
            </span>
          )}
          {photoCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <Images size={13} className="text-gold-ui" /> {t("reviews.photoCount", { n: photoCount })}
            </span>
          )}
        </div>
      </div>

      {/* bars */}
      <div className="space-y-1.5">
        {[5, 4, 3, 2, 1].map((n) => {
          const c = distribution[n] || 0;
          const pct = count ? (c / count) * 100 : 0;
          const on = active === n;
          return (
            <button
              key={n}
              onClick={() => onPick(n)}
              disabled={!c}
              aria-pressed={on}
              aria-label={t("reviews.ratingBarLabel", { n, count: c })}
              className={`flex w-full items-center gap-3 rounded-lg px-2 py-1 transition-colors
                          disabled:cursor-default disabled:opacity-45
                          ${on ? "bg-gold/12" : "hover:bg-surface"}`}
            >
              <span className="flex w-8 shrink-0 items-center gap-0.5 text-xs tabular-nums text-fg-muted">
                {n} <Star size={11} className="fill-gold-ui text-gold-ui" />
              </span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-fg/8">
                <motion.span
                  initial={{ width: 0 }}
                  whileInView={{ width: `${pct}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.1 + (5 - n) * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className={`block h-full rounded-full ${on ? "bg-gold-deep" : "bg-gold"}`}
                />
              </span>
              <span className="w-7 shrink-0 text-right text-xs tabular-nums text-fg-muted/70">{c}</span>
            </button>
          );
        })}
      </div>

      <button onClick={onWrite} className="btn-gold !min-h-12 justify-self-center md:justify-self-end">
        <PenLine size={17} /> {t("reviews.writeReview")}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Customer photo strip
 * ------------------------------------------------------------------ */
function PhotoStrip({ photos, onOpen }) {
  const { t } = useLang();
  const visible = photos.slice(0, 8);
  const extra = photos.length - visible.length;

  return (
    <div className="mt-6">
      <p className="mb-3 flex items-center gap-2 text-sm font-medium">
        <Images size={16} className="text-gold-ui" /> {t("reviews.customerPhotos")}
      </p>
      <div className="-mx-5 flex gap-2.5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {visible.map((p, i) => (
          <button
            key={p.url + i}
            onClick={() => onOpen(i)}
            aria-label={t("reviews.photoOf", { n: i + 1, total: photos.length })}
            className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl ring-1 ring-fg/10
                       transition-transform duration-300 hover:-translate-y-0.5 sm:h-24 sm:w-24"
          >
            <img
              src={p.url}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {i === visible.length - 1 && extra > 0 && (
              <span className="absolute inset-0 grid place-items-center bg-navy-950/60 text-sm font-medium text-on-ink backdrop-blur-[2px]">
                {t("reviews.seeAllPhotos", { n: extra })}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Filter + sort bar
 * ------------------------------------------------------------------ */
function FilterBar({
  sort, onSort, starFilter, onlyPhotos, onlyVerified,
  togglePhotos, toggleVerified, onClear, showClear, total, summary,
}) {
  const { t } = useLang();

  const chip = (on) =>
    `inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-[13px]
     transition-all duration-300 ${
       on
         ? "border-gold bg-gold/12 text-gold-deep"
         : "border-fg/12 bg-elevated text-fg-muted hover:border-fg/30 hover:text-fg"
     }`;

  return (
    <div className="my-6 flex flex-col gap-3 sm:my-7 sm:flex-row sm:items-center sm:justify-between">
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <span className="hidden shrink-0 items-center gap-1.5 pr-1 text-xs text-fg-muted/70 sm:inline-flex">
          <Filter size={14} />
        </span>
        <button onClick={togglePhotos} className={chip(onlyPhotos)} aria-pressed={onlyPhotos}>
          <Images size={14} /> {t("reviews.filterPhotos")}
          {summary.photoCount > 0 && <span className="tabular-nums opacity-60">{summary.photoCount}</span>}
        </button>
        <button onClick={toggleVerified} className={chip(onlyVerified)} aria-pressed={onlyVerified}>
          <BadgeCheck size={14} /> {t("reviews.filterVerified")}
          {summary.verifiedCount > 0 && <span className="tabular-nums opacity-60">{summary.verifiedCount}</span>}
        </button>
        {starFilter > 0 && (
          <span className={chip(true)}>
            <Star size={13} className="fill-gold-ui" /> {t("reviews.starLabel", { n: starFilter })}
          </span>
        )}
        {showClear && (
          <button
            onClick={onClear}
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-2
                       text-[13px] text-fg-muted underline-offset-2 transition-colors hover:text-fg hover:underline"
          >
            <X size={13} /> {t("reviews.clearFilters")}
          </button>
        )}
      </div>

      <label className="flex shrink-0 items-center gap-2 text-sm">
        <span className="text-fg-muted">{t("reviews.sortBy")}</span>
        <select
          value={sort}
          onChange={(e) => onSort(e.target.value)}
          className="min-h-11 rounded-full border border-fg/12 bg-elevated px-3.5 py-2 text-sm
                     transition-colors hover:border-fg/30 focus:border-gold focus:outline-none"
        >
          <option value="recent">{t("reviews.sortRecent")}</option>
          <option value="helpful">{t("reviews.sortHelpful")}</option>
          <option value="highest">{t("reviews.sortHighest")}</option>
          <option value="lowest">{t("reviews.sortLowest")}</option>
        </select>
      </label>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Ek review ka card
 * ------------------------------------------------------------------ */
function ReviewCard({ review: r, index, onPhoto }) {
  const { t } = useLang();
  const toast = useToast();
  const [votes, setVotes] = useState(r.helpfulCount || 0);
  const [voted, setVoted] = useState(() => readVoted().has(r._id));
  const [reported, setReported] = useState(false);

  const vote = async () => {
    if (voted) return;
    setVoted(true);
    setVotes((v) => v + 1);
    const set = readVoted();
    set.add(r._id);
    saveVoted(set);
    try {
      const res = await api.markHelpful(r._id);
      if (typeof res.helpfulCount === "number") setVotes(res.helpfulCount);
    } catch (err) {
      if (err.status !== 409) {
        setVoted(false);
        setVotes((v) => Math.max(0, v - 1));
        toast.error(err.message);
      }
    }
  };

  const report = async () => {
    setReported(true);
    try {
      const res = await api.reportReview(r._id);
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.45, delay: Math.min(index, 5) * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="card flex h-full flex-col p-6 transition-shadow duration-500 hover:shadow-lg"
    >
      <header className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-sm font-semibold text-on-ink">
          {r.name?.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium leading-tight">
            <span className="truncate">{r.name}</span>
            {r.isVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success">
                <BadgeCheck size={12} /> {t("reviews.verifiedBuyer")}
              </span>
            )}
          </p>
          <p className="mt-0.5 truncate text-xs text-fg-muted/70">
            {[r.city, dayIN(r.createdAt)].filter(Boolean).join(" · ")}
          </p>
        </div>
      </header>

      <Stars value={r.rating} size={14} className="mt-4" showHalf={false} />
      {r.title && <h3 className="mt-2 text-lg leading-snug">{r.title}</h3>}
      <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-fg-muted">{r.body}</p>

      {r.images?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {r.images.map((img, i) => (
            <button
              key={img.url}
              onClick={() => onPhoto(i)}
              aria-label={t("reviews.photoOf", { n: i + 1, total: r.images.length })}
              className="h-16 w-16 overflow-hidden rounded-xl ring-1 ring-fg/10 transition-transform
                         duration-300 hover:-translate-y-0.5 hover:ring-gold/40"
            >
              <img src={img.url} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {r.reply?.text && (
        <div className="mt-4 rounded-2xl bg-surface px-4 py-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-gold-deep">
            <MessageSquareQuote size={13} /> {t("reviews.shopReply")}
          </p>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-fg-muted">{r.reply.text}</p>
        </div>
      )}

      <footer className="mt-auto flex items-center gap-2 border-t border-fg/8 pt-4">
        <button
          onClick={vote}
          disabled={voted}
          aria-pressed={voted}
          title={voted ? t("reviews.markedHelpful") : t("reviews.helpful")}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all duration-300 ${
            voted
              ? "border-gold/40 bg-gold/10 text-gold-deep"
              : "border-fg/12 text-fg-muted hover:border-fg/30 hover:text-fg"
          }`}
        >
          <ThumbsUp size={13} className={voted ? "fill-gold-ui/30" : ""} />
          {votes > 0 ? t("reviews.helpfulWithCount", { n: votes }) : t("reviews.helpful")}
        </button>

        <button
          onClick={report}
          disabled={reported}
          title={t("reviews.report")}
          aria-label={t("reviews.report")}
          className="ml-auto grid h-8 w-8 place-items-center rounded-full text-fg-muted/40
                     transition-colors hover:text-danger disabled:opacity-40"
        >
          <Flag size={13} />
        </button>
      </footer>
    </motion.article>
  );
}
