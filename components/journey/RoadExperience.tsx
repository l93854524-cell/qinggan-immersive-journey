"use client";

import { useEffect, useRef, useState } from "react";
import { animate, stagger } from "animejs";
import { CountUp } from "countup.js";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MediaWorkstation } from "@/components/media/MediaWorkstation";
import { journeyDays } from "@/content/siteContent";
import styles from "./journeyExperience.module.css";

gsap.registerPlugin(ScrollTrigger);

export function JourneyHud() {
  const [day, setDay] = useState(1);
  const dayNumber = useRef<HTMLSpanElement>(null);
  const ticks = useRef<HTMLSpanElement>(null);
  const item = journeyDays.find((candidate) => candidate.day === day) ?? journeyDays[0];
  useEffect(() => {
    const frames = Array.from(document.querySelectorAll<HTMLElement>("[data-cinema-frame]"));
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const active = Number((entry.target as HTMLElement).dataset.activeDay ?? entry.target.id.replace("day-", ""));
      if (active) setDay(active);
    }), { threshold: .55 });
    frames.forEach((frame) => observer.observe(frame));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (dayNumber.current) new CountUp(dayNumber.current, day, { duration: .65, useGrouping: false }).start();
    if (ticks.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) animate(ticks.current.children, { opacity: [0.25, 1], scale: [0.9, 1], delay: stagger(45), duration: 420 });
  }, [day]);
  return <aside className={styles.journeyHud} aria-label="当前旅程位置">
    <div data-road-action="micro-route" data-open-source="animejs" className={styles.microRoute}><span ref={ticks}>{journeyDays.map((point) => <i data-current={point.day === day || undefined} key={point.day} />)}</span><b>路线数据待确认</b></div>
    <div data-road-action="dashboard" data-open-source="countupjs" className={styles.dashboard}><span>DAY <b ref={dayNumber}>1</b></span><strong>{item.place}</strong><small>行程数据确认中</small></div>
  </aside>;
}

export function RoadWindow({ id, need }: { id: string; need: string }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = root.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layers = node.querySelectorAll<HTMLElement>("[data-parallax-layer]");
    const context = gsap.context(() => layers.forEach((layer, index) => gsap.fromTo(layer, { xPercent: index === 0 ? -5 : index === 1 ? 6 : -9 }, { xPercent: index === 0 ? 5 : index === 1 ? -6 : 9, ease: "none", scrollTrigger: { trigger: node, start: "top bottom", end: "bottom top", scrub: true } })), node);
    return () => context.revert();
  }, []);
  return <section ref={root} data-road-action="road-window" data-open-source="parallax-background" className={styles.roadWindow} aria-label="车窗掠景过场">
    <header className={styles.roadWindowHeading}><span>ON THE ROAD</span><strong>{id}</strong><p>{need}</p></header>
    {["远景层", "近景层", "路面层"].map((layer, index) => <div data-parallax-layer className={styles[`roadLayer${index}`]} key={layer}><MediaWorkstation label={`${id} · ${layer}`} need={`${need}的${layer}真实影像`} use="随滚动横向掠过，连接前后章节" composition="横向宽幅；三个距离层必须来自同一路段或可连续剪辑的真实素材" /></div>)}
  </section>;
}

export function GuideNote({ children }: { children: string }) {
  const root = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const node = root.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(node, { clipPath: "inset(0 100% 0 0)", x: -20 }, { clipPath: "inset(0 0% 0 0)", x: 0, duration: .8, ease: "power3.out", scrollTrigger: { trigger: node, start: "top 86%", once: true } });
    return () => { tween.kill(); };
  }, []);
  return <p ref={root} data-road-action="guide-note" data-open-source="onscroll-typography" className={styles.guideNote}><span>路上发现</span>{children}</p>;
}

export function JourneyRetrospect() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = root.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const trigger = ScrollTrigger.create({ trigger: node, start: "top 70%", once: true, onEnter: () => animate(node.querySelectorAll("i"), { opacity: [0.2, 1], scale: [0.7, 1], delay: stagger(90), duration: 600, ease: "outQuad" }) });
    return () => { trigger.kill(); };
  }, []);
  return <section ref={root} data-road-action="journey-retrospect" data-open-source="embla repeating-image-transition fullscreen-clip" className={styles.retrospect}><p>八天，走成一条完整的路</p><div>{journeyDays.map((item) => <span key={item.day}><i />Day {String(item.day).padStart(2, "0")}<b>{item.place}</b></span>)}</div><h2>这 2,700 公里，不该只停在屏幕里。</h2><p>下一次，坐进车里的人可以是你。</p></section>;
}
