import type { RefObject } from "react";
import type { IntroState } from "./types";
import styles from "./journeyIntro.module.css";

interface IntroHeroProps {
  state: IntroState;
  onStart: () => void;
  copy: {
    subtitle: string;
    startLabel: string;
  };
  copyRef: RefObject<HTMLDivElement | null>;
}

export function IntroHero({ state, onStart, copy, copyRef }: IntroHeroProps) {
  const active = state === "idle";

  return (
    <div ref={copyRef} className={styles.heroContent} data-intro-copy aria-hidden={!active}>
      <div className={styles.brandMark} aria-label="品牌标识待补充">
        <span className={styles.brandMountain} aria-hidden="true" />
        <span>青甘大环线</span>
      </div>
      <div className={styles.heroTitleGroup}>
        <p className={styles.eyebrow}>QINGGAN LOOP · 8 DAYS</p>
        <h1>青甘大环线</h1>
        <p className={styles.subtitle}>{copy.subtitle}</p>
        <button type="button" className={styles.startButton} onClick={onStart} disabled={!active}>
          <span>{copy.startLabel}</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
      <div className={styles.heroFooter}>
        <span className={styles.soundStatus} aria-label="声音当前为静音">◌&nbsp; 静音</span>
        <span className={styles.scrollHint}>向下探索旅程</span>
      </div>
    </div>
  );
}
