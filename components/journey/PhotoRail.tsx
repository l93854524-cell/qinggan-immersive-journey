"use client";

import type { KeyboardEvent } from "react";
import useEmblaCarousel from "embla-carousel-react";
import type { JourneyMoment } from "@/content/siteContent";
import { MediaWorkstation } from "@/components/media/MediaWorkstation";
import styles from "./journeyExperience.module.css";

interface PhotoRailProps {
  day: number;
  moments: readonly JourneyMoment[];
  activeIndex: number;
  lockedIndex: number;
  onPreview: (index: number | null) => void;
  onLock: (index: number) => void;
  onMove: (direction: -1 | 1) => number;
}

export function PhotoRail({ day, moments, activeIndex, lockedIndex, onPreview, onLock, onMove }: PhotoRailProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: "center", containScroll: "trimSnaps", loop: false, dragFree: false });
  const handleKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = onMove(event.key === "ArrowLeft" ? -1 : 1);
    emblaApi?.scrollTo(next);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`#day-${day} [data-photo-index="${next}"]`)?.focus());
  };

  return <div data-testid="photo-rail" data-embla-photo-rail className={styles.photoRail} onPointerLeave={() => onPreview(null)}>
    <p className={styles.galleryGuide}>触碰画面，看看这一日的不同片段 <small>点击锁定 · 左右键切换</small></p>
    <div className={styles.photoViewport} ref={emblaRef}>
      <div className={styles.photoContainer}>
        {moments.map((moment, index) => <div className={styles.photoSlide} key={moment.label}>
          <button data-photo-index={index} type="button" className={`${styles.momentThumb} ${activeIndex === index ? styles.momentCurrent : ""}`} aria-pressed={lockedIndex === index} aria-label={`查看：${moment.label}`} onPointerEnter={() => onPreview(index)} onFocus={() => onPreview(index)} onClick={() => onLock(index)} onKeyDown={handleKey}>
            <span><MediaWorkstation label={`DAY ${String(day).padStart(2, "0")} · PHOTO RAIL · ${String(index + 1).padStart(2, "0")} / ${String(moments.length).padStart(2, "0")}`} need={moment.label} use="hover / focus 预览；点击或 Enter 锁定为主画面" composition="横向真实照片；主体避开左侧文字区" /></span>
            <b>{moment.label}</b>
          </button>
        </div>)}
      </div>
    </div>
  </div>;
}
