"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DayOneScene } from "./DayOneScene";
import { IntroHero } from "./IntroHero";
import { ScenicWindows } from "./ScenicWindows";
import type { IntroState } from "./types";
import { useIntroTimeline } from "./useIntroTimeline";
import styles from "./journeyIntro.module.css";

const introCopy = {
  subtitle: "八天，走进真正的西北",
  startLabel: "开始旅程",
};

export function JourneyIntro() {
  const [state, setState] = useState<IntroState>("idle");
  const rootRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const windowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const centerRef = useRef<HTMLDivElement>(null);
  const dayOneHeading = useRef<HTMLHeadingElement>(null);
  const completeIntro = useCallback(() => setState("day-1-ready"), []);

  useIntroTimeline({
    state,
    rootRef,
    copyRef,
    windowRefs,
    centerRef,
    onComplete: completeIntro,
    onFailure: completeIntro,
  });

  useEffect(() => {
    if (state !== "day-1-ready") return;
    const frame = requestAnimationFrame(() => dayOneHeading.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [state]);

  return (
    <main ref={rootRef} className={styles.journey} data-intro-state={state} aria-label="青甘大环线沉浸式旅程">
      <IntroHero
        copy={introCopy}
        copyRef={copyRef}
        state={state}
        onStart={() => state === "idle" && setState("transitioning")}
      />
      <ScenicWindows state={state} windowRefs={windowRefs} centerRef={centerRef} />
      <DayOneScene active={state === "day-1-ready"} headingRef={dayOneHeading} />
    </main>
  );
}
