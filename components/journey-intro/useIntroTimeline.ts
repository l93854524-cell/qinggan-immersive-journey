import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";
import { useRef } from "react";
import { selectIntroPhase, shouldAnimateIntro } from "./introDynamics.js";
import type { IntroState } from "./types";

interface IntroTimelineOptions {
  state: IntroState;
  rootRef: RefObject<HTMLElement | null>;
  copyRef: RefObject<HTMLElement | null>;
  windowRefs: RefObject<Array<HTMLElement | null>>;
  centerRef: RefObject<HTMLElement | null>;
  onComplete: () => void;
  onFailure: () => void;
  onDayOneActive: (active: boolean) => void;
}

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function useIntroTimeline({
  state,
  rootRef,
  copyRef,
  windowRefs,
  centerRef,
  onComplete,
  onFailure,
  onDayOneActive,
}: IntroTimelineOptions) {
  const settledRef = useRef(false);

  useGSAP(
    () => {
      if (state !== "transitioning") return;

      settledRef.current = false;
      const settle = (callback: () => void) => {
        if (settledRef.current) return;
        settledRef.current = true;
        callback();
      };

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const viewportWidth = window.innerWidth;
      const animate = shouldAnimateIntro({ reducedMotion, animationReady: true });

      if (!animate) {
        requestAnimationFrame(() => settle(onComplete));
        return;
      }

      try {
        const windows = windowRefs.current.filter((item): item is HTMLElement => item !== null);
        const center = centerRef.current;
        const copy = copyRef.current;
        if (!center || windows.length !== 5) throw new Error("Intro windows are not ready");

        const visibleIndices = viewportWidth < 768 ? [1, 2, 3] : [0, 1, 2, 3, 4];
        const visibleWindows = visibleIndices.map((index) => windows[index]);
        const sideWindows = visibleWindows.filter((item) => item !== center);
        const centerLeft = viewportWidth < 768 ? "33.333%" : "40%";
        const centerWidth = viewportWidth < 768 ? "33.334%" : "20%";
        const track = rootRef.current?.querySelector<HTMLElement>("[data-intro-track]");
        if (!track) throw new Error("Intro scroll track is not ready");

        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: track,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: ({ progress }) => onDayOneActive(selectIntroPhase(progress).kind === "complete"),
          },
        });

        gsap.set(copy, { autoAlpha: 0, y: -12 });
        const revealStarts = viewportWidth < 768 ? [0, 0.16, 0.3] : [0, 0.32, 0.12, 0.46, 0.23];
        visibleWindows.forEach((item, index) => {
          const fromTop = Number(item.dataset.windowIndex) % 2 === 0;
          timeline.fromTo(
            item,
            {
              autoAlpha: 0.65,
              yPercent: fromTop ? -92 : 92,
              clipPath: fromTop ? "inset(88% 0 0 0)" : "inset(0 0 88% 0)",
            },
            { autoAlpha: 1, yPercent: 0, clipPath: "inset(0 0 0 0)", duration: 0.95, ease: "power1.inOut" },
            revealStarts[index],
          );
        });
        timeline
          .set(center, { position: "absolute", left: centerLeft, top: 0, width: centerWidth, height: "100%", zIndex: 3 }, 0.9)
          .to(sideWindows, {
            autoAlpha: 0,
            xPercent: (index, item: HTMLElement) => Number(item.dataset.windowIndex) < 2 ? -180 : 180,
            scale: 0.94,
            duration: 2.6,
            ease: "power3.inOut",
          }, 0.9)
          .to(center, { left: 0, width: "100%", duration: 2.6, ease: "power3.inOut" }, 0.9);
      } catch {
        settle(onFailure);
      }
    },
    { scope: rootRef, dependencies: [state, onComplete, onFailure, onDayOneActive] },
  );
}
