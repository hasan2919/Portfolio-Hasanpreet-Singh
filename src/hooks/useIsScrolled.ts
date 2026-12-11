"use client";

import { useEffect, useState } from "react";

/* =========================================
   IS SCROLLED
   True once the page is scrolled past the
   threshold. State changes only when the
   answer flips, so scrolling does not
   re-render the component on every frame.
========================================= */

export function useIsScrolled(threshold = 20): boolean {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      setIsScrolled(window.scrollY > threshold);
    };

    const handleScroll = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, [threshold]);

  return isScrolled;
}
