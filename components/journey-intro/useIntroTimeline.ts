import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";
import { selectIntroPhase, shouldAnimateIntro } from "./introDynamics.js";
import type { IntroState } from "./types";

interface IntroTimelineOptions {
  state: IntroState;
  rootRef: RefObject<HTMLElement | null>;
  copyRef: RefObject<HTMLElement | null>;
  mainRef: RefObject<HTMLElement | null>;
  wrapperRef: RefObject<HTMLDivElement | null>;
  gridRef: RefObject<HTMLUListElement | null>;
  itemRefs: RefObject<Array<HTMLLIElement | null>>;
  titleRef: RefObject<HTMLHeadingElement | null>;
  descriptionRef: RefObject<HTMLParagraphElement | null>;
  onComplete: () => void;
  onFailure: () => void;
  onDayOneActive: (active: boolean) => void;
}

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function useIntroTimeline({
  state,
  rootRef,
  copyRef,
  mainRef,
  wrapperRef,
  gridRef,
  itemRefs,
  titleRef,
  descriptionRef,
  onComplete,
  onFailure,
  onDayOneActive,
}: IntroTimelineOptions) {
  useGSAP(
    () => {
      if (state !== "transitioning") return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!shouldAnimateIntro({ reducedMotion, animationReady: true })) {
        requestAnimationFrame(onComplete);
        return;
      }

      try {
        const grid = gridRef.current;
        const main = mainRef.current;
        const wrapper = wrapperRef.current;
        const title = titleRef.current;
        const description = descriptionRef.current;
        const items = itemRefs.current.filter((item): item is HTMLLIElement => item !== null);
        if (!grid || !main || !wrapper || !title || !description || items.length !== 12) {
          throw new Error("Sticky grid is not ready");
        }

        const columns = Array.from({ length: 3 }, () => [] as HTMLLIElement[]);
        items.forEach((item, index) => columns[index % 3].push(item));

        gsap.set(copyRef.current, { autoAlpha: 0, y: -12 });
        gsap.set(description, { autoAlpha: 0 });

        gsap.from(wrapper, {
          yPercent: -100,
          ease: "none",
          scrollTrigger: {
            trigger: main,
            start: "top bottom",
            end: "top top",
            scrub: true,
          },
        });

        gsap.from(title, {
          autoAlpha: 0,
          duration: 0.7,
          ease: "power1.out",
          scrollTrigger: {
            trigger: main,
            start: "top 57%",
            toggleActions: "play none none reset",
          },
        });

        const reveal = gsap.timeline();
        const viewportHeight = window.innerHeight;
        const distance = viewportHeight - (viewportHeight - grid.offsetHeight) / 2;
        columns.forEach((column, columnIndex) => {
          const fromTop = columnIndex % 2 === 0;
          reveal.from(
            column,
            {
              y: distance * (fromTop ? -1 : 1),
              stagger: { each: 0.06, from: fromTop ? "end" : "start" },
              ease: "power1.inOut",
            },
            "grid-reveal",
          );
        });

        const zoom = gsap.timeline({ defaults: { duration: 1, ease: "power3.inOut" } });
        zoom
          .to(grid, { scale: 2.05 })
          .to(columns[0], { xPercent: -40 }, "<")
          .to(columns[2], { xPercent: 40 }, "<")
          .to(
            columns[1],
            {
              yPercent: (index) => (index < Math.floor(columns[1].length / 2) ? -1 : 1) * 40,
              duration: 0.5,
              ease: "power1.inOut",
            },
            "-=0.5",
          );

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: main,
            start: "top 25%",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: ({ progress }) => onDayOneActive(selectIntroPhase(progress).kind === "complete"),
          },
        });

        timeline
          .add(reveal)
          .add(zoom, "-=0.6")
          .to(description, { autoAlpha: 1, duration: 0.32, ease: "power1.inOut" }, "-=0.32");
      } catch {
        onFailure();
      }
    },
    { scope: rootRef, dependencies: [state, onComplete, onFailure, onDayOneActive] },
  );
}
