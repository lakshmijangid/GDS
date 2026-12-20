import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Reveal from "./Reveal";
import { useLang } from "../context/LanguageContext";

const STEP_KEYS = [1, 2, 3, 4];

export default function HowItWorks() {
  const { t } = useLang();
  const ref = useRef(null);
  const steps = STEP_KEYS.map((i) => ({
    n: String(i).padStart(2, "0"),
    title: t(`how.s${i}Title`),
    text: t(`how.s${i}Text`),
  }));
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.75", "end 0.6"],
  });
  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section id="how" className="section relative overflow-hidden bg-ink text-on-ink grain">
      <div className="pointer-events-none absolute left-1/2 top-0 h-96 w-[50rem] -translate-x-1/2 glow-gold opacity-30" />

      <div className="container-x relative">
        <Reveal className="mx-auto mb-11 max-w-2xl text-center sm:mb-16">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">
            {t("how.eyebrow")}
          </p>
          <h2 className="text-[2rem] text-on-ink sm:text-5xl">
            {t("how.titleA")} <span className="italic text-gold-light">{t("how.titleB")}</span>
          </h2>
          <p className="mt-5 text-on-ink/60">
            {t("how.subtitle")}
          </p>
        </Reveal>

        <div ref={ref} className="relative mx-auto max-w-3xl">
          {/* Progress line */}
          <div className="absolute left-[1.45rem] top-2 hidden h-[calc(100%-1rem)] w-px bg-on-ink/12 sm:block">
            <motion.div style={{ height: lineHeight }} className="w-full bg-gold-light" />
          </div>

          <div className="space-y-8 sm:space-y-10">
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.06}>
                <div className="flex gap-5 sm:gap-7">
                  <span className="relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold/35 bg-ink font-display text-sm font-semibold text-gold-light">
                    {s.n}
                  </span>
                  <div className="pt-1.5">
                    <h3 className="mb-2 text-xl text-on-ink sm:text-2xl">{s.title}</h3>
                    <p className="max-w-xl leading-relaxed text-on-ink/60">{s.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
