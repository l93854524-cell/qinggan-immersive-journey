"use client";

import { useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { MediaWorkstation } from "@/components/media/MediaWorkstation";
import { journeyDays } from "@/content/siteContent";
import styles from "./journeyExperience.module.css";

export function MemoryFilm() {
  const [emblaRef] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps", loop: false });
  const [openDay, setOpenDay] = useState<number | null>(null);
  const triggers = useRef(new Map<number, HTMLButtonElement>());
  const day = journeyDays.find((item) => item.day === openDay);
  const close = () => {
    const target = openDay;
    setOpenDay(null);
    requestAnimationFrame(() => target && triggers.current.get(target)?.focus());
  };

  return <>
    <div ref={emblaRef} data-testid="memory-film" data-embla-memory="true" className={styles.memoryViewport}>
      <div className={styles.memoryContainer}>
        {journeyDays.map((item) => <div className={styles.memorySlide} key={item.day}>
          <button ref={(node) => { if (node) triggers.current.set(item.day, node); }} type="button" aria-label={`打开 Day ${String(item.day).padStart(2, "0")} 日内相册`} onClick={() => setOpenDay(item.day)}>
            <span className={styles.memoryMedia}><MediaWorkstation label={`DAY ${String(item.day).padStart(2, "0")} · 记忆底片`} need={`${item.place}代表照片`} use="八日回顾底片；点击展开同日相册" composition="竖向底片裁切；地点主体清楚可辨" /></span>
            <b>Day {String(item.day).padStart(2, "0")}</b><strong>{item.place}</strong>
          </button>
        </div>)}
      </div>
    </div>
    {day && <div className={styles.albumBackdrop} role="presentation">
      <section className={styles.memoryAlbum} role="dialog" aria-modal="true" aria-label={`Day ${String(day.day).padStart(2, "0")} 日内相册`}>
        <button className={styles.albumClose} type="button" onClick={close} aria-label="关闭相册">×</button>
        <p className={styles.kicker}>DAY {String(day.day).padStart(2, "0")} · MEMORY ALBUM</p><h2>{day.place}</h2>
        <div className={styles.albumGrid}>{day.moments.map((moment, index) => <div className={styles.albumMedia} key={moment.label}><MediaWorkstation workstation="memory-album" label={`${String(index + 1).padStart(2, "0")} / ${String(day.moments.length).padStart(2, "0")} · ${moment.label}`} need={moment.label} use="日内相册大图" composition="横向真实照片；保持地点与人物关系" /></div>)}</div>
      </section>
    </div>}
  </>;
}
