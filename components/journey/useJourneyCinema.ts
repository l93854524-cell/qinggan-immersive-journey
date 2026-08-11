"use client";

import type { RefObject } from "react";
import { useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function useJourneyCinema(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let context: gsap.Context | undefined;
    const resizeObserver = new ResizeObserver(() => {
      if (root.getBoundingClientRect().height > 0) ScrollTrigger.refresh();
    });
    resizeObserver.observe(root);
    void import("splitting").then(({ default: Splitting }) => {
      if (disposed) return;
      context = gsap.context(() => {
        Splitting({ target: Array.from(root.querySelectorAll("[data-splitting]")), by: "chars" });
      const frames = gsap.utils.toArray<HTMLElement>("[data-cinema-frame]");
      frames.forEach((frame) => {
        const copy = frame.querySelector<HTMLElement>("[data-cinema-copy]");
        const lines = frame.querySelectorAll<HTMLElement>("[data-cinema-line]");
        const rail = frame.querySelector<HTMLElement>("[data-memory-rail]");

        gsap.set(lines, { autoAlpha: 0, y: 28 });
        gsap.set(rail, { autoAlpha: 0, y: 18 });

        ScrollTrigger.create({
          trigger: frame,
          start: "top 64%",
          end: "bottom 36%",
          onEnter: () => frame.dataset.cinemaActive = "true",
          onEnterBack: () => frame.dataset.cinemaActive = "true",
          onLeave: () => delete frame.dataset.cinemaActive,
          onLeaveBack: () => delete frame.dataset.cinemaActive,
        });

        gsap.timeline({
          scrollTrigger: {
            trigger: frame,
            start: "top 72%",
            end: "top 32%",
            scrub: 0.65,
          },
        }).to(lines, { autoAlpha: 1, y: 0, stagger: 0.1, ease: "power3.out" })
          .to(rail, { autoAlpha: 1, y: 0, ease: "power3.out" }, "<0.18")
          .to(copy, { yPercent: -4, ease: "none" }, 0);
      });
      }, root);
    });

    return () => { disposed = true; resizeObserver.disconnect(); context?.revert(); };
  }, [rootRef]);
}

/** ScrollTextMotion-style chapter handoff: native scroll stays in control. */
export function useDualDayTransition(sectionRef: RefObject<HTMLElement | null>, count: number) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => setIndex(self.progress < .42 ? 0 : 1),
    });
    return () => trigger.kill();
  }, [count, sectionRef]);
  return index;
}
