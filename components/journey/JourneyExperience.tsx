"use client";

import type { RefObject } from "react";
import { useEffect, useState } from "react";
import { businessProfile, journeyDays, pricingProfile, serviceProof } from "@/content/siteContent";
import styles from "./journeyExperience.module.css";

interface JourneyExperienceProps {
  headingRef: RefObject<HTMLHeadingElement | null>;
}

type Overlay = "route" | "service" | "inquiry" | null;

export function JourneyExperience({ headingRef }: JourneyExperienceProps) {
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [formStep, setFormStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!overlay) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOverlay(null);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [overlay]);

  return (
    <div className={styles.experience}>
      <header className={styles.nav}>
        <a href="#day-1" className={styles.logo}>青甘大环线 <small>QINGGAN LOOP</small></a>
        <nav aria-label="旅程控制">
          <button type="button" onClick={() => setOverlay("route")}>路线总览</button>
          <button type="button" onClick={() => setOverlay("service")}>沿途服务</button>
          <a href="#footprints">八日回顾</a>
          <span aria-label="声音当前为静音">静音 ◌</span>
        </nav>
      </header>

      {journeyDays.map((item, index) => (
        <section id={`day-${item.day}`} className={`${styles.chapter} ${styles[item.tone]}`} key={item.day}>
          <div className={styles.mediaPlaceholder} role="img" aria-label={item.media.alt}>
            <span>MEDIA SLOT {String(item.day).padStart(2, "0")}</span>
          </div>
          <div className={styles.chapterVeil} />
          <div className={styles.chapterCount}>{String(item.day).padStart(2, "0")} <i>/ 08</i></div>
          <div className={styles.chapterCopy}>
            <p>DAY {String(item.day).padStart(2, "0")}</p>
            {index === 0 ? <h2 ref={headingRef} tabIndex={-1} data-testid="day-one-heading">{item.place} · 启程</h2> : <h2>{item.place}</h2>}
            <h3>{item.title}</h3>
            <p>{item.note}</p>
            <button type="button" onClick={() => setOverlay("service")}>了解今日体验亮点 <span>→</span></button>
          </div>
          <div className={styles.chapterFooter}>
            <span>声音 · 静音</span>
            <span>{index < journeyDays.length - 1 ? `下一站 · ${journeyDays[index + 1].place}` : "继续 · 八日足迹"}</span>
          </div>
        </section>
      ))}

      <section id="footprints" className={styles.footprints}>
        <p className={styles.kicker}>THE JOURNEY, REMEMBERED</p>
        <h2>八日足迹回顾</h2>
        <p>好风景，值得用心感受；好旅程，值得慢慢收藏。</p>
        <div className={styles.timeline}>
          {journeyDays.map((item) => <a href={`#day-${item.day}`} key={item.day}><b>DAY {String(item.day).padStart(2, "0")}</b><span>{item.place}</span></a>)}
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
          <button className={styles.primaryAction} type="button" onClick={() => setOverlay("inquiry")}>获取私享封顶方案 <span>→</span></button>
          <button type="button" onClick={() => setOverlay("inquiry")}>领取完整八日路线手册 <span>→</span></button>
        </div>
        <p className={styles.businessPlaceholder}>
          {businessProfile.companyName ?? "[公司名称待补充]"} · {businessProfile.contactPhone ?? "[联系电话待补充]"}
        </p>
      </section>

      {overlay && (
        <div className={styles.overlayBackdrop} role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setOverlay(null)}>
          <section className={styles.overlay} role="dialog" aria-modal="true" aria-label={overlay === "route" ? "八日路线总览" : overlay === "service" ? "沿途服务说明" : "私享方案需求"}>
            <button className={styles.close} type="button" onClick={() => setOverlay(null)} aria-label="关闭">×</button>
            {overlay === "route" && <RouteOverview />}
            {overlay === "service" && <ServiceDetails />}
            {overlay === "inquiry" && <InquiryFlow step={formStep} setStep={setFormStep} submitted={submitted} setSubmitted={setSubmitted} />}
          </section>
        </div>
      )}
    </div>
  );
}

function RouteOverview() {
  return <><p className={styles.kicker}>ROUTE OVERVIEW</p><h2>八日行程总览</h2><div className={styles.routeLayout}><div className={styles.routeMap}><svg viewBox="0 0 520 600" aria-label="八日环线路线示意图"><path d="M90 90 C80 210 170 230 150 340 S230 520 335 485 S445 350 390 240 S300 80 210 105" /><circle cx="90" cy="90" r="9" /><circle cx="150" cy="340" r="9" /><circle cx="335" cy="485" r="9" /><circle cx="390" cy="240" r="9" /><circle cx="210" cy="105" r="9" /></svg><span>真实路线坐标将在资料确认后替换</span></div><div className={styles.routeList}>{journeyDays.map((item) => <a href={`#day-${item.day}`} key={item.day}><b>DAY {String(item.day).padStart(2, "0")}</b><span>{item.place}</span><i>→</i></a>)}</div></div></>;
}

function ServiceDetails() {
  return <><p className={styles.kicker}>SERVICE, IN CONTEXT</p><h2>服务不是口号，它发生在沿途</h2><div className={styles.serviceDetails}>{serviceProof.map((item) => <article key={item.title}><i>{item.icon}</i><div><h3>{item.title}</h3><p>{item.body}</p></div></article>)}</div><p className={styles.condition}>具体车辆、酒店、门票、天气和开放条件以正式方案为准。</p></>;
}

function InquiryFlow({ step, setStep, submitted, setSubmitted }: { step: number; setStep: (value: number) => void; submitted: boolean; setSubmitted: (value: boolean) => void }) {
  const [people, setPeople] = useState("");
  const [date, setDate] = useState("");
  const [phone, setPhone] = useState("");
  if (submitted) return <div className={styles.receipt}><p className={styles.kicker}>REQUEST RECEIVED</p><h2>需求已收到</h2><p>需求编号将在真实接口接入后生成。</p><ol><li>需求已收到</li><li>车辆确认</li><li>住宿确认</li><li>门票与核心体验确认</li><li>正式方案完成</li></ol><p>最长一小时完成资源确认，短信状态与顾问联系方式将在配置后显示。</p></div>;
  const canContinue = step === 1 ? Boolean(people) : step === 2 ? Boolean(date) : /^1\d{10}$/.test(phone);
  return <form className={styles.inquiry} onSubmit={(event) => { event.preventDefault(); if (canContinue) setSubmitted(true); }}><p className={styles.kicker}>PRIVATE PLAN · {step} / 3</p><h2>获取私享封顶方案</h2>{step === 1 && <fieldset><legend>人数</legend><div className={styles.choices}>{["2 人", "3 人", "4 人", "5 人", "6 人", "多人团队"].map((value) => <label key={value}><input type="radio" name="people" value={value} checked={people === value} onChange={() => setPeople(value)} required /><span>{value}</span></label>)}</div></fieldset>}{step === 2 && <label className={styles.field}>出发日期<input type="date" value={date} onChange={(event) => setDate(event.target.value)} required /></label>}{step === 3 && <><label className={styles.field}>手机号<input type="tel" inputMode="tel" placeholder="用于接收路线与方案" value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, 11))} required /></label><label className={styles.consent}><input type="checkbox" /> 我同意旅行顾问通过微信解释方案（可选）</label><div className={styles.cap}>{pricingProfile.priceCeiling ? `预算封顶 ¥${pricingProfile.priceCeiling}` : pricingProfile.pricingNote}</div></>}<div className={styles.formActions}>{step > 1 && <button type="button" onClick={() => setStep(step - 1)}>上一步</button>}{step < 3 ? <button type="button" disabled={!canContinue} onClick={() => setStep(step + 1)}>继续</button> : <button type="submit" disabled={!canContinue}>提交需求</button>}</div></form>;
}
