"use client";

import { useCallback, useRef, useState } from "react";
import { DayOneScene } from "./DayOneScene";
import { IntroHero } from "./IntroHero";
import { StickyGridScene } from "./StickyGridScene";
import type { IntroState } from "./types";
import { useIntroTimeline } from "./useIntroTimeline";
import styles from "./journeyIntro.module.css";

const introCopy = {
  subtitle: "八天，走进真正的西北",
  startLabel: "开始旅程",
};

export function JourneyIntro() {
  const [state, setState] = useState<IntroState>("idle");
  const [dayOneActive, setDayOneActive] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<Array<HTMLLIElement | null>>([]);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const dayOneHeading = useRef<HTMLHeadingElement>(null);
  const completeIntro = useCallback(() => {
    setState("day-1-ready");
    setDayOneActive(true);
  }, []);

  useIntroTimeline({
    state,
    rootRef,
    copyRef,
    mainRef,
    wrapperRef,
    gridRef,
    itemRefs,
    titleRef,
    descriptionRef,
    onComplete: completeIntro,
    onFailure: completeIntro,
    onDayOneActive: setDayOneActive,
  });

  return (
    <main ref={rootRef} className={styles.journey} data-intro-state={state} aria-label="青甘大环线沉浸式旅程">
      <div className={styles.introTrack} data-intro-track>
        <IntroHero
          copy={introCopy}
          copyRef={copyRef}
          state={state}
          onStart={() => state === "idle" && setState("transitioning")}
        />
        <StickyGridScene
          state={state}
          mainRef={mainRef}
          wrapperRef={wrapperRef}
          gridRef={gridRef}
          itemRefs={itemRefs}
          titleRef={titleRef}
          descriptionRef={descriptionRef}
        />
      </div>
      <DayOneScene active={dayOneActive} headingRef={dayOneHeading} />
    </main>
  );
}
