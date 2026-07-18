"use client";

import { useEffect, useRef, useState } from "react";
import { DayOneScene } from "./DayOneScene";
import { IntroHero } from "./IntroHero";
import { ScenicWindows } from "./ScenicWindows";
import type { IntroState } from "./types";
import styles from "./journeyIntro.module.css";

const introCopy = {
  subtitle: "八天，走进真正的西北",
  startLabel: "开始旅程",
};

export function JourneyIntro() {
  const [state, setState] = useState<IntroState>("idle");
  const dayOneHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (state === "day-1-ready") dayOneHeading.current?.focus();
  }, [state]);

  return (
    <main className={styles.journey} aria-label="青甘大环线沉浸式旅程">
      <IntroHero copy={introCopy} state={state} onStart={() => setState("day-1-ready")} />
      <ScenicWindows state={state} />
      <DayOneScene active={state === "day-1-ready"} headingRef={dayOneHeading} />
    </main>
  );
}
