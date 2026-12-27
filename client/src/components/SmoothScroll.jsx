import { useEffect } from "react";
import Lenis from "lenis";
import { useLocation } from "react-router-dom";
import { registerLenis } from "../lib/scrollLock";

/**
 * Lenis smooth scroll — wahi "premium site" wala feel.
 * Admin panel par band rakha hai (wahan native scroll behtar hai).
 */
export default function SmoothScroll({ enabled = true }) {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    });
    // Modal/drawer khulne par isi instance ko rokna hota hai
    registerLenis(lenis);

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    // Anchor links ko Lenis se scroll karwayein.
    // Navbar "/#features" jaise links deta hai, isliye path+hash dono handle karte hain.
    const onClick = (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      const a = e.target.closest?.("a[href]");
      if (!a || a.target === "_blank") return;

      const href = a.getAttribute("href") || "";
      const hashAt = href.indexOf("#");
      if (hashAt < 0) return;

      const hash = href.slice(hashAt);
      if (hash.length < 2) return;

      // Doosre page ka anchor ho to router ko navigate karne dein
      const path = href.slice(0, hashAt);
      if (path && path !== window.location.pathname) return;

      const el = document.querySelector(hash);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -96 });
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(rafId);
      registerLenis(null);
      lenis.destroy();
    };
  }, [enabled]);

  // Route badalne par top par
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}
