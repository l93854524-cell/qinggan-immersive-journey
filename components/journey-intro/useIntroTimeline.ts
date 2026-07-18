import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import type { RefObject } from "react";
import { useRef } from "react";
import { selectIntroDuration, shouldAnimateIntro } from "./introDynamics.js";
import type { IntroState } from "./types";

interface IntroTimelineOptions {
  state: IntroState;
  rootRef: RefObject<HTMLElement | null>;
  copyRef: RefObject<HTMLElement | null>;
  windowRefs: RefObject<Array<HTMLElement | null>>;
  centerRef: RefObject<HTMLElement | null>;
  onComplete: () => void;
  onFailure: () => void;
}

gsap.registerPlugin(useGSAP);

export function useIntroTimeline({
  state,
  rootRef,
  copyRef,
  windowRefs,
  centerRef,
  onComplete,
  onFailure,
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
        const duration = selectIntroDuration({ reducedMotion, viewportWidth });
        const exitDuration = viewportWidth < 768 ? 0.2 : 0.75;

        const timeline = gsap.timeline({
          defaults: { ease: "power3.inOut" },
          onComplete: () => settle(onComplete),
        });

        timeline
          .to(copy, { autoAlpha: 0, y: -12, duration: 0.35 }, 0)
          .fromTo(
            visibleWindows,
            { autoAlpha: 0, clipPath: "inset(0 49% 0 49%)", scale: 1.06 },
            { autoAlpha: 1, clipPath: "inset(0 0% 0 0%)", scale: 1, duration: 1.2, stagger: { each: 0.07, from: "center" } },
            0.25,
          )
          .set(center, { position: "absolute", left: centerLeft, top: 0, width: centerWidth, height: "100%", zIndex: 3 }, 2.15)
          .to(sideWindows, { autoAlpha: 0, scale: 0.96, duration: exitDuration }, 2.15)
          .to(center, { left: 0, width: "100%", duration: Math.max(0.2, duration - 2.15) }, 2.15);
      } catch {
        settle(onFailure);
      }
    },
    { scope: rootRef, dependencies: [state, onComplete, onFailure] },
  );
}
