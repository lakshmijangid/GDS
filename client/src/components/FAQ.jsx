import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import Reveal from "./Reveal";
import { useSite } from "../context/SiteContext";
import { useLang } from "../context/LanguageContext";

export default function FAQ() {
  const { product } = useSite();
  const { t } = useLang();
  const [open, setOpen] = useState(0);

  if (!product?.faqs?.length) return null;

  return (
    <section id="faq" className="section bg-surface">
      <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal>
          <p className="eyebrow mb-4">{t("faq.eyebrow")}</p>
          <h2 className="text-[2rem] sm:text-[2.75rem]">
            {t("faq.titleA")} <span className="italic text-gold-deep">{t("faq.titleB")}</span>
          </h2>
          <p className="mt-5 text-fg-muted">
            {t("faq.subtitle")}
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="divide-y divide-fg/10 border-y border-fg/10">
            {product.faqs.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={i}>
                  <button
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-start justify-between gap-5 py-5 text-left transition-colors hover:text-gold-deep"
                  >
                    <span className="font-display text-lg font-medium leading-snug sm:text-xl">
                      {f.q}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-fg/15"
                    >
                      <Plus size={15} />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 pr-10 leading-relaxed text-fg-muted">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
