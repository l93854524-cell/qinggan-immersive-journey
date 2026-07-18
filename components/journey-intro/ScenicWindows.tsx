import { scenicScenes } from "./scenes";
import type { IntroState } from "./types";
import styles from "./journeyIntro.module.css";

interface ScenicWindowsProps {
  state: IntroState;
}

export function ScenicWindows({ state }: ScenicWindowsProps) {
  return (
    <div className={styles.scenicStage} data-state={state} aria-hidden="true">
      {scenicScenes.map((scene, index) => (
        <div
          className={`${styles.scenicWindow} ${styles[scene.fallbackClass]}`}
          data-testid="scenic-window"
          data-scene={scene.id}
          data-center-window={scene.role === "hero" ? "true" : undefined}
          data-window-index={index}
          key={scene.id}
        >
          <span className={styles.sceneLabel}>{scene.label}</span>
        </div>
      ))}
      <div className={styles.softVeil} />
    </div>
  );
}
