"use client";

import { useRef } from "react";
import { IntroHero } from "./IntroHero";
import { StickyGridScene } from "./StickyGridScene";
import { useIntroTimeline } from "./useIntroTimeline";
import styles from "./journeyIntro.module.css";

export function JourneyIntro() {
  const rootRef = useRef<HTMLElement>(null);
  const gatewayRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const foregroundRef = useRef<HTMLImageElement>(null);
  const backdropRef = useRef<HTMLImageElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<Array<HTMLLIElement | null>>([]);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  useIntroTimeline({
    rootRef,
    gatewayRef,
    copyRef,
    foregroundRef,
    backdropRef,
    mainRef,
    wrapperRef,
    gridRef,
    itemRefs,
    titleRef,
    descriptionRef,
  });

  return (
    <main ref={rootRef} className={styles.journey} data-intro-state="active" aria-label="青甘大环线沉浸式旅程">
      <div className={styles.introTrack} data-intro-track>
        <IntroHero
          gatewayRef={gatewayRef}
          copyRef={copyRef}
          foregroundRef={foregroundRef}
          backdropRef={backdropRef}
        />
        <StickyGridScene
          state="transitioning"
          mainRef={mainRef}
          wrapperRef={wrapperRef}
          gridRef={gridRef}
          itemRefs={itemRefs}
          titleRef={titleRef}
          descriptionRef={descriptionRef}
        />
      </div>
    </main>
  );
}
