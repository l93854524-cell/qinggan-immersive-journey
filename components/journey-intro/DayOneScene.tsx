import type { RefObject } from "react";
import styles from "./journeyIntro.module.css";

interface DayOneSceneProps {
  active: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

export function DayOneScene({ active, headingRef }: DayOneSceneProps) {
  return (
    <section className={styles.dayOne} data-active={active} aria-hidden={!active}>
      <div className={styles.dayOneBackdrop} aria-hidden="true" />
      <div className={styles.dayOneTopline}>
        <span>01 / 08</span>
        <span>旅程开始</span>
      </div>
      <div className={styles.dayOneCopy}>
        <p>DAY 01</p>
        <h2 ref={headingRef} tabIndex={-1} data-testid="day-one-heading">
          兰州 · 启程
        </h2>
        <h3>城市退到身后，辽阔开始出现</h3>
        <p className={styles.dayOneBody}>
          从黄河之滨出发，车窗外的颜色逐渐变得开阔。真正的旅程，从离开熟悉的街道开始。
        </p>
      </div>
      <div className={styles.dayOneFooter}>
        <span>声音 · 静音</span>
        <span>继续向下，进入第一段旅程 ↓</span>
      </div>
    </section>
  );
}
