"use client";

import type { RefObject } from "react";
import { useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { animate, createDrawable, createMotionPath } from "animejs";
import { MediaWorkstation } from "@/components/media/MediaWorkstation";
import { businessProfile, journeyDays, pricingProfile, routeAtlas, serviceProof, storyBlocks } from "@/content/siteContent";
import styles from "./journeyExperience.module.css";
import { useDualDayTransition, useJourneyCinema } from "./useJourneyCinema";
import { PhotoRail } from "./PhotoRail";
import { usePhotoSelection } from "./usePhotoSelection";
import { MemoryFilm } from "./MemoryFilm";
import { GuideNote, JourneyHud, JourneyRetrospect, RoadWindow } from "./RoadExperience";

interface JourneyExperienceProps {
  headingRef: RefObject<HTMLHeadingElement | null>;
}

type Overlay = "route" | "service" | "handbook" | "inquiry" | null;
type InquiryData = { people: string; date: string; phone: string };
type JourneyDay = typeof journeyDays[number];
const guideNotes: Record<string, string> = {
  departure: "从兰州开始，熟悉的城市节奏会慢慢退到身后。",
  "northwest-first-sight": "丹霞的颜色会跟着当天光线改变，慢一点看。",
  "time-deepens": "洞窟选择与进入时间，以实际预约和开放安排为准。",
  "changing-window": "今天路很长，真正的风景有很大一部分发生在车窗外。",
  "slow-down": "盐湖倒影和湖面状态都由当天的风与天气决定。",
  "return-home": "最后一段路适合回看，不急着马上进入下一张清单。",
};

function JourneyChapter({ items, index, headingRef }: { items: readonly JourneyDay[]; index: number; headingRef: RefObject<HTMLHeadingElement | null> }) {
  const sectionRef = useRef<HTMLElement>(null);
  const activeDayIndex = useDualDayTransition(sectionRef, items.length);
  const item = items[activeDayIndex] ?? items[0];
  const selection = usePhotoSelection(item.moments.length);
  const [activeCondition, setActiveCondition] = useState<string | null>(null);
  const activeMoment = selection.activeIndex;
  const selectedMoment = item.moments[activeMoment];
  const selectedImage = selectedMoment.image ?? item.media.image;
  const mediaStyle = selectedImage ? { backgroundImage: `url(${selectedImage})` } : undefined;

  const nextStory = storyBlocks[index + 1];
  const nextPlace = nextStory ? journeyDays.find((day) => day.storyBlock === nextStory.id)?.place : null;

  return <section ref={sectionRef} id={`day-${items[0].day}`} data-cinema-frame data-road-action={items.length > 1 ? "cinematic-handoff" : undefined} data-dual-day={items.length > 1 || undefined} data-active-day={item.day} data-selected-moment={activeMoment} className={`${styles.cinemaFrame} ${styles[item.tone]}`}>
    {items.slice(1).map((day) => <span className={styles.dayAnchor} id={`day-${day.day}`} key={day.day} />)}
    <div className={styles.cinemaSticky}>
      {items.length > 1 && <div data-dual-day-signal className={styles.dualDaySignal} aria-label={`Day ${items[0].day} 到 Day ${items[1].day}`}>
        {items.map((day, dayIndex) => <span data-current={dayIndex === activeDayIndex || undefined} key={day.day}>DAY {String(day.day).padStart(2, "0")}</span>)}
      </div>}
      <div data-cinema-media className={`${styles.cinemaMedia} ${styles[`moment${activeMoment}`]}`} role="img" aria-label={`${item.media.alt}：${item.moments[activeMoment].alt}`} style={mediaStyle}>
        {item.media.video && <video className={styles.chapterVideo} src={item.media.video} poster={item.media.image ?? undefined} muted loop playsInline autoPlay />}
        {!item.media.image && !item.media.video && <MediaWorkstation testId={index === 0 ? "hero-media-workstation" : undefined} label={`DAY ${String(item.day).padStart(2, "0")} · 主画面`} need={item.day === 1 ? `兰州抵达：${item.moments[activeMoment].label}` : `${item.place}：${item.moments[activeMoment].label}`} use="这一日的全屏叙事主画面，并与底部缩略图选择同步" composition="16:9 横幅；人物或地标避开左侧文字区；保留景深与前进方向" kind="video" />}
      </div>
      <div className={styles.cinemaVeil} />
      <div data-cinema-copy className={styles.cinemaCopy}>
        <p data-cinema-line data-day-marker className={styles.dayMarker}>Day {String(item.day).padStart(2, "0")} <i>· {item.duration}</i></p>
        {index === 0 ? <h2 data-cinema-line ref={headingRef} tabIndex={-1} data-testid="day-one-heading">{item.place}</h2> : <h2 data-cinema-line>{item.place}</h2>}
        <h3 className={styles.screenReaderTitle}>{item.title}</h3>
        <div data-cinema-line data-title-mask className={styles.titleMask} aria-hidden="true"><span data-splitting>{item.title}</span></div>
        <p data-cinema-line className={styles.cinemaNote}>{item.note}</p>
        {item.anchors.length > 0 && <div data-cinema-line className={styles.storyAnchors} aria-label="文中地点">
          {item.anchors.map((anchor) => <button type="button" key={anchor.label} onPointerEnter={() => selection.preview(anchor.moment)} onPointerLeave={selection.clearPreview} onFocus={() => selection.preview(anchor.moment)} onClick={() => { selection.lock(anchor.moment); if ("condition" in anchor && anchor.condition) setActiveCondition(item.conditions[0] ?? null); }}>{anchor.label}</button>)}
        </div>}
        {activeCondition && <aside className={styles.conditionNote}><span>沿途说明</span><p>{activeCondition}</p><button type="button" onClick={() => setActiveCondition(null)}>收起说明</button></aside>}
        <GuideNote>{guideNotes[item.storyBlock]}</GuideNote>
      </div>
      <div data-memory-rail data-chapter-gallery className={styles.chapterGallery} aria-label={`第 ${item.day} 天画面选择`}>
        <PhotoRail key={item.day} day={item.day} moments={item.moments} activeIndex={selection.activeIndex} lockedIndex={selection.lockedIndex} onPreview={(index) => index === null ? selection.clearPreview() : selection.preview(index)} onLock={selection.lock} onMove={selection.move} />
        <p className={styles.nextDay}>{nextPlace ? `继续前行 · ${nextPlace}` : "旅程在这里收进记忆"}</p>
      </div>
    </div>
  </section>;
}

export function JourneyExperience({ headingRef }: JourneyExperienceProps) {
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [formStep, setFormStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [inquiryData, setInquiryData] = useState<InquiryData>({ people: "", date: "", phone: "" });
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const cinemaRootRef = useRef<HTMLDivElement>(null);
  useJourneyCinema(cinemaRootRef);
  const openOverlay = (next: Exclude<Overlay, null>, trigger: HTMLElement) => {
    lastTriggerRef.current = trigger;
    setOverlay(next);
  };
  const closeOverlay = (restoreFocus = true) => {
    setOverlay(null);
    if (restoreFocus) requestAnimationFrame(() => lastTriggerRef.current?.focus());
  };
  const navigateToDay = (day: number) => {
    closeOverlay(false);
    requestAnimationFrame(() => document.querySelector(`#day-${day}`)?.scrollIntoView());
  };

  useEffect(() => {
    if (!overlay) return;
    const frame = requestAnimationFrame(() => closeButtonRef.current?.focus());
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") return closeOverlay();
      if (event.key !== "Tab") return;
      const focusable = Array.from(overlayRef.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled])') ?? []);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", close);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("keydown", close); };
  }, [overlay]);

  return (
    <div ref={cinemaRootRef} className={styles.experience}>
      <header className={styles.nav}>
        <a href="#day-1" className={styles.logo}>青甘大环线 <small>QINGGAN LOOP</small></a>
        <nav aria-label="旅程控制">
          <button type="button" onClick={(event) => openOverlay("route", event.currentTarget)}>路线总览</button>
          <a href="#footprints">八日回顾</a>
          <span aria-label="声音当前为静音">静音 ◌</span>
        </nav>
      </header>
      <JourneyHud />

      <main>
      {storyBlocks.map((story, index) => {
        const items = journeyDays.filter((day) => day.storyBlock === story.id);
        const roadWindow = index === 1 ? <RoadWindow id="路上窗口 A" need="兰州至祁连山、张掖方向的公路与地貌" /> : index === 3 ? <RoadWindow id="路上窗口 B" need="当金山至柴达木的长途车窗" /> : index === 4 ? <RoadWindow id="路上窗口 C" need="茶卡至青海湖的盐湖、水面、草原或沿湖公路" /> : null;
        return <div className={styles.storySequence} key={story.id}>{roadWindow}<JourneyChapter items={items} index={index} headingRef={headingRef} /></div>;
      })}

      <section id="footprints" className={styles.footprints}>
        <p className={styles.kicker}>THE JOURNEY, REMEMBERED</p>
        <h2>八日足迹回顾</h2>
        <p>好风景，值得用心感受；好旅程，值得慢慢收藏。</p>
        <MemoryFilm />
        <div className={styles.serviceStrip}>
          {serviceProof.map((item) => <div key={item.title}><i>{item.icon}</i><b>{item.title}</b><span>{item.body}</span></div>)}
        </div>
      </section>

      <JourneyRetrospect />

      <section className={styles.conversion}>
        <div>
          <p className={styles.kicker}>YOUR PRIVATE JOURNEY</p>
          <h2>下一段旅程，由我们为您定制</h2>
          <p>路线、车辆、住宿和核心体验确认后，再给出不超过预算上限的正式方案。</p>
        </div>
        <div className={styles.actions}>
          <button className={styles.primaryAction} type="button" onClick={(event) => openOverlay("inquiry", event.currentTarget)}>获取私享封顶方案 <span>→</span></button>
          <button type="button" onClick={(event) => openOverlay("handbook", event.currentTarget)}>领取完整八日路线手册 <span>→</span></button>
          <button type="button" onClick={(event) => openOverlay("service", event.currentTarget)}>了解沿途服务 <span>→</span></button>
        </div>
        <p className={styles.businessPlaceholder}>
          {businessProfile.companyName ?? "[公司名称待补充]"} · {businessProfile.contactPhone ?? "[联系电话待补充]"}
        </p>
      </section>
      </main>

      {overlay && (
        <div className={styles.overlayBackdrop} role="presentation" onMouseDown={(event) => event.target === event.currentTarget && closeOverlay()}>
          <section ref={overlayRef} className={styles.overlay} role="dialog" aria-modal="true" aria-label={overlay === "route" ? "八日路线图册" : overlay === "service" ? "沿途服务说明" : overlay === "handbook" ? "领取八日路线手册" : "私享方案需求"}>
            <button ref={closeButtonRef} className={styles.close} type="button" onClick={() => closeOverlay()} aria-label="关闭">×</button>
            {overlay === "route" && <RouteAtlas onNavigate={navigateToDay} />}
            {overlay === "service" && <ServiceDetails />}
            {overlay === "handbook" && <HandbookForm phone={inquiryData.phone} setPhone={(phone) => setInquiryData((current) => ({ ...current, phone }))} />}
            {overlay === "inquiry" && <InquiryFlow step={formStep} setStep={setFormStep} submitted={submitted} setSubmitted={setSubmitted} data={inquiryData} setData={setInquiryData} />}
          </section>
        </div>
      )}
    </div>
  );
}

function RouteAtlas({ onNavigate }: { onNavigate: (day: number) => void }) {
  const [activeDay, setActiveDay] = useState(1);
  const [emblaRef, emblaApi] = useEmblaCarousel({ axis: "y", align: "start", containScroll: "trimSnaps", duration: 24 });
  const routePathRef = useRef<SVGPathElement>(null);
  const routeMarkerRef = useRef<SVGCircleElement>(null);
  const activeIndex = Math.max(0, journeyDays.findIndex((item) => item.day === activeDay));

  useRouteGeometryMotion(routeAtlas.geometry, routePathRef, routeMarkerRef, activeDay);

  useEffect(() => {
    if (!emblaApi) return;
    const syncSelectedDay = () => setActiveDay(journeyDays[emblaApi.selectedScrollSnap()]?.day ?? 1);
    emblaApi.on("select", syncSelectedDay);
    return () => { emblaApi.off("select", syncSelectedDay); };
  }, [emblaApi]);

  const previewDay = (day: number) => {
    const index = journeyDays.findIndex((item) => item.day === day);
    setActiveDay(day);
    emblaApi?.scrollTo(index);
  };

  return <section className={styles.routeAtlas} data-testid="route-atlas" data-open-source="fullscreen-clip animejs embla" data-active-day={activeDay}>
    <div className={styles.routeAtlasHeading}>
      <p className={styles.kicker}>ROUTE ATLAS · 08 DAYS</p>
      <h2>八日行程图册</h2>
      <p>从兰州开始，沿着已确认的八日安排，一路看到西北如何慢慢展开。</p>
    </div>
    <div className={styles.routeAtlasLayout}>
      <section className={styles.routePaper} aria-label="八日路线图">
        {routeAtlas.geometry ? <svg viewBox={routeAtlas.geometry.viewBox} className={styles.routeGeometry} aria-label="已确认的八日路线">
          <path ref={routePathRef} className={styles.routeGeometryPath} d={routeAtlas.geometry.path} />
          {routeAtlas.geometry.points.map((point) => <g className={styles.routeGeometryPoint} data-current={point.day === activeDay || undefined} key={point.day}>
            <circle cx={point.x} cy={point.y} r="9" />
            <text x={point.x} y={point.y - 18}>DAY {String(point.day).padStart(2, "0")}</text>
          </g>)}
          <circle ref={routeMarkerRef} className={styles.routeGeometryMarker} r="6" />
        </svg> : <div className={styles.routeCoordinatePending} data-testid="route-coordinate-pending">
          <p className={styles.kicker}>GEOMETRY STATUS</p>
          <strong>{routeAtlas.coordinateStatus}</strong>
          <span>这里将在核验后放入青甘八日的真实路线坐标与路径；现在不以示意曲线伪装为实际道路。</span>
          <small>DAY {String(activeDay).padStart(2, "0")} · {journeyDays[activeIndex].place}</small>
        </div>}
      </section>
      <aside className={styles.routeDayRail} aria-label="八日旅程片列">
        <p>触碰或拖动，查看每一天</p>
        <div className={styles.routeDayViewport} ref={emblaRef}>
          <div className={styles.routeDayContainer}>
            {journeyDays.map((item) => <div className={styles.routeDaySlide} key={item.day}>
              <button type="button" className={styles.routeDayPlate} data-current={item.day === activeDay || undefined} aria-pressed={item.day === activeDay} onMouseEnter={() => previewDay(item.day)} onFocus={() => previewDay(item.day)} onClick={() => onNavigate(item.day)}>
                <span className={styles.routeDayMedia}><i>媒体工位</i><b>这里需要放 Day {item.day} {item.moments[0].label}的代表照片</b></span>
                <span className={styles.routeDayCopy}><em>DAY {String(item.day).padStart(2, "0")}</em><strong>{item.place}</strong><small>{item.title}</small></span>
                <span className={styles.routeDayArrow} aria-hidden="true">↗</span>
              </button>
            </div>)}
          </div>
        </div>
      </aside>
    </div>
  </section>;
}

function useRouteGeometryMotion(
  geometry: typeof routeAtlas.geometry,
  pathRef: RefObject<SVGPathElement | null>,
  markerRef: RefObject<SVGCircleElement | null>,
  activeDay: number,
) {
  useEffect(() => {
    const path = pathRef.current;
    const marker = markerRef.current;
    if (!geometry || !path || !marker || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const drawable = createDrawable(path);
    const activePoint = geometry.points.find((point) => point.day === activeDay) ?? geometry.points[0];
    const progress = geometry.points.length > 1 ? geometry.points.indexOf(activePoint) / (geometry.points.length - 1) : 1;
    const draw = animate(drawable, { draw: `0 ${Math.max(0.08, progress)}`, duration: 1300, ease: "inOutQuad" });
    const motionPath = createMotionPath(path, progress);
    const move = animate(marker, { ...motionPath, duration: 1300, ease: "inOutQuad" });
    return () => { draw.cancel(); move.cancel(); };
  }, [activeDay, geometry, markerRef, pathRef]);
}

function ServiceDetails() {
  return <><p className={styles.kicker}>SERVICE, IN CONTEXT</p><h2>服务不是口号，它发生在沿途</h2><div className={styles.repeatingFrames} data-open-source="repeating-image-transition"><span /><span /><span /><span><MediaWorkstation workstation="service-evidence" label="服务证据 · 真实沿途场景" need="独立用车、行驶、抵达协调或真实用餐记录" use="服务说明唯一一次层叠展开" composition="真实记录感；不出现无法兑现的车型、酒店或人物" /></span></div><div className={styles.serviceDetails}>{serviceProof.map((item) => <article key={item.title}><i>{item.icon}</i><div><h3>{item.title}</h3><p>{item.body}</p></div></article>)}</div><p className={styles.condition}>具体车辆、酒店、门票、天气和开放条件以正式方案为准。</p></>;
}

function HandbookForm({ phone, setPhone }: { phone: string; setPhone: (value: string) => void }) {
  const [sent, setSent] = useState(false);
  if (sent) return <div className={styles.receipt}><p className={styles.kicker}>HANDBOOK REQUESTED</p><h2>路线手册已申请</h2><p>短信接口接入后，完整八日路线手册会发送到你的手机。</p></div>;
  return <form className={styles.inquiry} onSubmit={(event) => { event.preventDefault(); if (/^1\d{10}$/.test(phone)) setSent(true); }}><p className={styles.kicker}>EIGHT-DAY HANDBOOK</p><h2>领取完整八日路线手册</h2><p>只需手机号，不需要先提交人数和日期。</p><label className={styles.field}>手机号<input type="tel" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, 11))} placeholder="用于接收路线手册" required /></label><label className={styles.consent}><input type="checkbox" /> 我同意旅行顾问通过微信解释路线（可选）</label><div className={styles.formActions}><button type="submit" disabled={!/^1\d{10}$/.test(phone)}>发送路线手册</button></div></form>;
}

function InquiryFlow({ step, setStep, submitted, setSubmitted, data, setData }: { step: number; setStep: (value: number) => void; submitted: boolean; setSubmitted: (value: boolean) => void; data: InquiryData; setData: (value: InquiryData) => void }) {
  const { people, date, phone } = data;
  const [planVisible, setPlanVisible] = useState(false);
  const [planRead, setPlanRead] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  if (submitted) return <div className={styles.receipt}><p className={styles.kicker}>REQUEST RECEIVED</p><h2>需求已收到</h2><p>需求编号将在真实接口接入后生成。</p><ol><li>需求已收到</li><li>车辆确认</li><li>住宿确认</li><li>门票与核心体验确认</li><li>正式方案完成</li></ol><p>最长一小时完成资源确认，短信状态与顾问联系方式将在配置后显示。</p><button type="button" onClick={() => setPlanVisible(true)}>查看正式方案框架</button>{planVisible && <div className={styles.formalPlan}><p className={styles.kicker}>FORMAL PLAN</p><h3>正式方案</h3><dl><div><dt>行程摘要</dt><dd>青甘经典八日线路，最终日期与节点以确认方案为准。</dd></div><div><dt>车辆与住宿</dt><dd>[车辆信息待补充] · [住宿信息待补充]</dd></div><div><dt>服务包含</dt><dd>[包含项目待补充]</dd></div><div><dt>不包含</dt><dd>[不包含项目待补充]</dd></div><div><dt>正式封顶价</dt><dd>[价格待资源确认后填入]</dd></div></dl><label className={styles.consent}><input type="checkbox" checked={planRead} onChange={(event) => setPlanRead(event.target.checked)} /> 我已阅读行程、价格与条件</label><button type="button" disabled={!planRead} onClick={() => setConfirmed(true)}>确认方案</button>{confirmed && <div className={styles.payment}><h3>付款入口</h3><p>[支付服务与退款说明待配置]</p><button type="button" disabled>等待真实支付接口</button><small>付款结果以后端记录为准。</small></div>}</div>}</div>;
  const canContinue = step === 1 ? Boolean(people) : step === 2 ? Boolean(people && date) : Boolean(people && date && /^1\d{10}$/.test(phone));
  return <form className={styles.inquiry} onSubmit={(event) => { event.preventDefault(); if (canContinue) setSubmitted(true); }}><p className={styles.kicker}>PRIVATE PLAN · {step} / 3</p><h2>获取私享封顶方案</h2>{step === 1 && <fieldset><legend>人数</legend><div className={styles.choices}>{["2 人", "3 人", "4 人", "5 人", "6 人", "多人团队"].map((value) => <label key={value}><input type="radio" name="people" value={value} checked={people === value} onChange={() => setData({ ...data, people: value })} required /><span>{value}</span></label>)}</div></fieldset>}{step === 2 && <label className={styles.field}>出发日期<input type="date" value={date} onChange={(event) => setData({ ...data, date: event.target.value })} required /></label>}{step === 3 && <><label className={styles.field}>手机号<input type="tel" inputMode="tel" placeholder="用于接收路线与方案" value={phone} onChange={(event) => setData({ ...data, phone: event.target.value.replace(/\D/g, "").slice(0, 11) })} required /></label><label className={styles.consent}><input type="checkbox" /> 我同意旅行顾问通过微信解释方案（可选）</label><div className={styles.cap}>{pricingProfile.priceCeiling ? `预算封顶 ¥${pricingProfile.priceCeiling}` : pricingProfile.pricingNote}</div></>}<div className={styles.formActions}>{step > 1 && <button key={`back-${step}`} type="button" onClick={() => setStep(step - 1)}>上一步</button>}{step < 3 ? <button key={`next-${step}`} type="button" disabled={!canContinue} onClick={() => setStep(step + 1)}>继续</button> : <button key="submit" type="submit" disabled={!canContinue}>提交需求</button>}</div></form>;
}
