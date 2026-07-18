"use client";

import type { RefObject } from "react";
import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function useJourneyCinema(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const context = gsap.context(() => {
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

    return () => context.revert();
  }, [rootRef]);
}

export function useRouteLineDraw(routeOpen: boolean, pathRef: RefObject<SVGPathElement | null>) {
  useEffect(() => {
    const path = pathRef.current;
    if (!routeOpen || !path || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const length = path.getTotalLength();
    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
    const tween = gsap.to(path, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" });
    return () => { tween.kill(); };
  }, [routeOpen, pathRef]);
}
