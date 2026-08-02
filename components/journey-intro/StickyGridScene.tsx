import type { RefObject } from "react";
import { stickyGridMedia } from "./stickyGridMedia";
import type { IntroState } from "./types";
import styles from "./journeyIntro.module.css";

interface StickyGridSceneProps {
  state: IntroState;
  mainRef: RefObject<HTMLElement | null>;
  wrapperRef: RefObject<HTMLDivElement | null>;
  gridRef: RefObject<HTMLUListElement | null>;
  itemRefs: RefObject<Array<HTMLLIElement | null>>;
  titleRef: RefObject<HTMLHeadingElement | null>;
  descriptionRef: RefObject<HTMLParagraphElement | null>;
}

export function StickyGridScene({ state, mainRef, wrapperRef, gridRef, itemRefs, titleRef, descriptionRef }: StickyGridSceneProps) {
  return (
    <section className={styles.stickyGridStage} data-state={state} aria-label="青甘大环线影像序章">
      <figure className={styles.stickyGridHero} data-testid="sticky-grid-hero">
        <img className={styles.stickyGridHeroImage} src="/media/sticky-grid/06.png" alt="七彩丹霞日落" />
      </figure>
      <section ref={mainRef} className={styles.stickyGridMain} data-sticky-main>
        <div ref={wrapperRef} className={styles.stickyGridWrapper} data-sticky-wrapper>
          <div className={styles.stickyGridContent}>
            <h2 ref={titleRef} className={styles.stickyGridTitle} data-testid="sticky-grid-title">青甘大环线</h2>
            <p ref={descriptionRef} className={styles.stickyGridDescription} data-testid="sticky-grid-description">
              世界远比想象中辽阔，而旅程才刚刚开始。
            </p>
          </div>
          <div className={styles.stickyGallery}>
            <ul ref={gridRef} className={styles.stickyGrid} data-sticky-grid>
              {stickyGridMedia.map((image, index) => (
                <li
                  ref={(node) => { itemRefs.current[index] = node; }}
                  className={styles.stickyGridItem}
                  data-testid="sticky-grid-item"
                  data-grid-column={index % 3}
                  key={image.src}
                >
                  <img className={styles.stickyGridImage} src={image.src} alt={image.alt} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </section>
  );
}
