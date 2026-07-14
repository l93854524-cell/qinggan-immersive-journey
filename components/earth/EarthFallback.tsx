import styles from "./earthExperience.module.css";

export function EarthFallback() {
  return (
    <section className={styles.fallback} aria-label="静态地球备用画面">
      <div className={styles.fallbackImage} role="img" aria-label="亚洲面向镜头的蓝绿色地球" />
      <p>当前设备无法开启实时地球，已显示静态画面。</p>
    </section>
  );
}
