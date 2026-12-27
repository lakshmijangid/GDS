import { useEffect } from "react";

/**
 * Overlay khulte hi page ko jamaane ke liye.
 *
 * Sirf `body { overflow: hidden }` kaafi nahi hai: Lenis wheel/touch
 * events par preventDefault() karke khud window ko scroll karta hai,
 * isliye background chalta rehta hai aur modal ke andar native scroll
 * hota hi nahi. Isliye yahan Lenis ko rokte bhi hain.
 *
 * Counter isliye ki do overlay ek saath khul sakte hain (jaise review
 * ke photo par lightbox) — pehla lock lagata hai, aakhri hi kholta hai.
 */
let lenis = null;
let locks = 0;

export function registerLenis(instance) {
  lenis = instance;
  // Overlay pehle se khula ho to naya instance bhi ruka hua mile
  if (locks > 0) lenis?.stop();
}

export function lockScroll() {
  locks += 1;
  if (locks > 1) return;
  lenis?.stop();
  document.body.style.overflow = "hidden";
}

export function unlockScroll() {
  locks = Math.max(0, locks - 1);
  if (locks > 0) return;
  document.body.style.overflow = "";
  lenis?.start();
}

/** Overlay ke liye: khulte hi lock, band ya unmount par unlock. */
export function useScrollLock(open) {
  useEffect(() => {
    if (!open) return;
    lockScroll();
    return unlockScroll;
  }, [open]);
}
