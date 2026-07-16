"use client";

import { EarthExperience } from "@/components/earth/EarthExperience";
import { type FormEvent, useEffect, useReducer, useState } from "react";
import { DayOneArrival } from "./DayOneArrival";
import {
  initialOpeningState,
  SOUND_PREFERENCE_KEY,
  transitionOpening,
} from "./openingMachine.js";
import styles from "./openingJourney.module.css";

export function OpeningJourney() {
  const [state, dispatch] = useReducer(transitionOpening, initialOpeningState);
  const [city, setCity] = useState("");
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (state.step !== "earth" || !state.earthReady) return;
    const timer = window.setTimeout(
      () => dispatch({ type: "EARTH_COMPLETE" }),
      reducedMotion ? 600 : 4_800,
    );
    return () => window.clearTimeout(timer);
  }, [reducedMotion, state.earthReady, state.step]);

  useEffect(() => {
    if (state.step !== "handoff") return;
    const timer = window.setTimeout(
      () => dispatch({ type: "HANDOFF_COMPLETE" }),
      reducedMotion ? 120 : 700,
    );
    return () => window.clearTimeout(timer);
  }, [reducedMotion, state.step]);

  const selectSound = (enabled: boolean) => {
    try {
      localStorage.setItem(SOUND_PREFERENCE_KEY, String(enabled));
    } catch {
      // Storage is optional; the current journey still uses this choice.
    }
    dispatch({ type: "SELECT_SOUND", enabled });
  };

  const submitOrigin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch({ type: "SUBMIT_ORIGIN", city });
  };

  if (state.step === "day1") {
    return <DayOneArrival originCity={state.originCity} />;
  }

  if (state.step === "earth" || state.step === "handoff") {
    return (
      <section
        className={`${styles.earthStage} ${state.step === "handoff" ? styles.isLeaving : ""}`}
        aria-label="从地球进入青甘"
      >
        <EarthExperience onReady={() => dispatch({ type: "EARTH_READY" })} />
        {state.originCity ? (
          <p className={styles.originCaption}>从{state.originCity}出发</p>
        ) : null}
      </section>
    );
  }

  return (
    <section className={styles.setup} aria-label="旅程设置">
      {state.step === "idle" ? (
        <div className={styles.panel}>
          <p className={styles.eyebrow}>青甘大环线 · 八日</p>
          <h1>从这里，进入真正的西北</h1>
          <button className={styles.primary} onClick={() => dispatch({ type: "START" })}>
            开始旅程
          </button>
        </div>
      ) : null}

      {state.step === "sound" ? (
        <div className={styles.panel}>
          <p className={styles.eyebrow}>声音</p>
          <h1>是否开启旅程声音？</h1>
          <div className={styles.actions}>
            <button className={styles.primary} onClick={() => selectSound(true)}>
              开启声音
            </button>
            <button className={styles.secondary} onClick={() => selectSound(false)}>
              保持静音
            </button>
          </div>
        </div>
      ) : null}

      {state.step === "origin" ? (
        <form className={styles.panel} onSubmit={submitOrigin}>
          <p className={styles.eyebrow}>可选</p>
          <h1>你准备从哪里出发？</h1>
          <label htmlFor="origin-city">出发城市</label>
          <input
            id="origin-city"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            placeholder="例如：上海"
          />
          <div className={styles.actions}>
            <button className={styles.primary} type="submit">
              生成我的启程
            </button>
            <button
              className={styles.secondary}
              type="button"
              onClick={() => dispatch({ type: "SKIP_ORIGIN" })}
            >
              直接出发
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
