"use client";

import type { RefObject } from "react";
import { useEffect, useRef, useState } from "react";
import { businessProfile, journeyDays, pricingProfile, serviceProof } from "@/content/siteContent";
import styles from "./journeyExperience.module.css";
import { useJourneyCinema, useRouteLineDraw } from "./useJourneyCinema";

interface JourneyExperienceProps {
  headingRef: RefObject<HTMLHeadingElement | null>;
}

type Overlay = "route" | "service" | "handbook" | "inquiry" | null;
type InquiryData = { people: string; date: string; phone: string };
type JourneyDay = typeof journeyDays[number];

function JourneyChapter({ item, index, headingRef }: { item: JourneyDay; index: number; headingRef: RefObject<HTMLHeadingElement | null> }) {
  const [activeMoment, setActiveMoment] = useState(0);
  const selectMoment = (momentIndex: number) => setActiveMoment(momentIndex);
  const mediaStyle = item.media.image ? { backgroundImage: `url(${item.media.image})` } : undefined;

  return <section id={`day-${item.day}`} data-cinema-frame data-selected-moment={activeMoment} className={`${styles.cinemaFrame} ${styles[item.tone]}`} key={item.day}>
    <div className={styles.cinemaSticky}>
      <div className={`${styles.cinemaMedia} ${styles[`moment${activeMoment}`]}`} role="img" aria-label={`${item.media.alt}：${item.moments[activeMoment]}`} style={mediaStyle}>
        {item.media.video && <video className={styles.chapterVideo} src={item.media.video} poster={item.media.image ?? undefined} muted loop playsInline autoPlay />}
      </div>
      <div className={styles.cinemaVeil} />
      <div data-cinema-copy className={styles.cinemaCopy}>
        <p data-cinema-line className={styles.dayMarker}>Day {String(item.day).padStart(2, "0")} <i>· {item.duration}</i></p>
        {index === 0 ? <h2 data-cinema-line ref={headingRef} tabIndex={-1} data-testid="day-one-heading">{item.place}</h2> : <h2 data-cinema-line>{item.place}</h2>}
        <h3 data-cinema-line>{item.title}</h3>
        <p data-cinema-line className={styles.cinemaNote}>{item.note}</p>
      </div>
      <div data-memory-rail data-chapter-gallery className={styles.chapterGallery} aria-label={`第 ${item.day} 天画面选择`}>
        <p className={styles.galleryGuide}>触碰画面，看看这一日的不同片段</p>
        <div className={styles.galleryMoments}>
          {item.moments.map((moment, momentIndex) => <button key={moment} type="button" className={`${styles.momentThumb} ${activeMoment === momentIndex ? styles.momentCurrent : ""}`} aria-pressed={activeMoment === momentIndex} aria-label={`查看：${moment}`} onPointerEnter={() => selectMoment(momentIndex)} onFocus={() => selectMoment(momentIndex)} onClick={() => selectMoment(momentIndex)}>
            <span className={styles[`thumb${momentIndex}`]}><i>{String(momentIndex + 1).padStart(2, "0")}</i></span>
            <b>{moment}</b>
          </button>)}
        </div>
        <p className={styles.nextDay}>{index < journeyDays.length - 1 ? `继续前行 · ${journeyDays[index + 1].place}` : "旅程在这里收进记忆"}</p>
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
  const routePathRef = useRef<SVGPathElement>(null);
  useJourneyCinema(cinemaRootRef);
  useRouteLineDraw(overlay === "route", routePathRef);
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

      <main>
      {journeyDays.map((item, index) => <JourneyChapter item={item} index={index} headingRef={headingRef} key={item.day} />)}

      <section id="footprints" className={styles.footprints}>
        <p className={styles.kicker}>THE JOURNEY, REMEMBERED</p>
        <h2>八日足迹回顾</h2>
        <p>好风景，值得用心感受；好旅程，值得慢慢收藏。</p>
        <div className={styles.filmStrip}>
          {journeyDays.map((item) => <a href={`#day-${item.day}`} key={item.day}><span className={styles[`film${item.tone}`]} /><b>Day {String(item.day).padStart(2, "0")}</b><strong>{item.place}</strong></a>)}
        </div>
        <div className={styles.serviceStrip}>
          {serviceProof.map((item) => <div key={item.title}><i>{item.icon}</i><b>{item.title}</b><span>{item.body}</span></div>)}
        </div>
      </section>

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
          <section ref={overlayRef} className={styles.overlay} role="dialog" aria-modal="true" aria-label={overlay === "route" ? "八日路线总览" : overlay === "service" ? "沿途服务说明" : overlay === "handbook" ? "领取八日路线手册" : "私享方案需求"}>
            <button ref={closeButtonRef} className={styles.close} type="button" onClick={() => closeOverlay()} aria-label="关闭">×</button>
            {overlay === "route" && <RouteOverview onNavigate={navigateToDay} routePathRef={routePathRef} />}
            {overlay === "service" && <ServiceDetails />}
            {overlay === "handbook" && <HandbookForm phone={inquiryData.phone} setPhone={(phone) => setInquiryData((current) => ({ ...current, phone }))} />}
            {overlay === "inquiry" && <InquiryFlow step={formStep} setStep={setFormStep} submitted={submitted} setSubmitted={setSubmitted} data={inquiryData} setData={setInquiryData} />}
          </section>
        </div>
      )}
    </div>
  );
}

function RouteOverview({ onNavigate, routePathRef }: { onNavigate: (day: number) => void; routePathRef: RefObject<SVGPathElement | null> }) {
  return <><p className={styles.kicker}>ROUTE OVERVIEW</p><h2>八日行程总览</h2><div className={styles.routeLayout}><div className={styles.routeMap}><svg viewBox="0 0 520 600" aria-label="八日环线路线示意图"><path ref={routePathRef} className={styles.routePath} d="M90 90 C80 210 170 230 150 340 S230 520 335 485 S445 350 390 240 S300 80 210 105" /><circle cx="90" cy="90" r="9" /><circle cx="150" cy="340" r="9" /><circle cx="335" cy="485" r="9" /><circle cx="390" cy="240" r="9" /><circle cx="210" cy="105" r="9" /></svg><span>真实路线坐标将在资料确认后替换</span></div><div className={styles.routeList}>{journeyDays.map((item) => <a href={`#day-${item.day}`} onClick={(event) => { event.preventDefault(); onNavigate(item.day); }} key={item.day}><b>DAY {String(item.day).padStart(2, "0")}</b><span>{item.place}</span><i>→</i></a>)}</div></div></>;
}

function ServiceDetails() {
  return <><p className={styles.kicker}>SERVICE, IN CONTEXT</p><h2>服务不是口号，它发生在沿途</h2><div className={styles.repeatingFrames} aria-hidden="true"><span /><span /><span /><span /></div><div className={styles.serviceDetails}>{serviceProof.map((item) => <article key={item.title}><i>{item.icon}</i><div><h3>{item.title}</h3><p>{item.body}</p></div></article>)}</div><p className={styles.condition}>具体车辆、酒店、门票、天气和开放条件以正式方案为准。</p></>;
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
