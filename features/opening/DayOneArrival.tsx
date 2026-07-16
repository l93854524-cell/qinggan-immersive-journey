import styles from "./openingJourney.module.css";

interface DayOneArrivalProps {
  originCity: string | null;
}

export function DayOneArrival({ originCity }: DayOneArrivalProps) {
  return (
    <section className={styles.dayOne} aria-label="第一天：抵达兰州">
      <div>
        <p className={styles.eyebrow}>DAY 1 · 兰州</p>
        <h1>离开城市，旅行开始了</h1>
        <p>
          {originCity ? `从${originCity}出发，` : "从熟悉的城市出发，"}
          穿过云层抵达兰州。接下来的八天，从这里真正开始。
        </p>
      </div>
    </section>
  );
}
