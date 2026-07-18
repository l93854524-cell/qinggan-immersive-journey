import type { RefObject } from "react";
import { scenicScenes } from "./scenes";
import type { IntroState } from "./types";
import styles from "./journeyIntro.module.css";

interface ScenicWindowsProps {
  state: IntroState;
  windowRefs: RefObject<Array<HTMLDivElement | null>>;
  centerRef: RefObject<HTMLDivElement | null>;
}

export function ScenicWindows({ state, windowRefs, centerRef }: ScenicWindowsProps) {
  return (
    <div className={styles.scenicStage} data-state={state} aria-hidden="true">
      {scenicScenes.map((scene, index) => (
        <div
          ref={(node) => {
            windowRefs.current[index] = node;
            if (scene.role === "hero") centerRef.current = node;
          }}
          className={`${styles.scenicWindow} ${styles[scene.fallbackClass]}`}
          data-testid="scenic-window"
          data-scene={scene.id}
          data-center-window={scene.role === "hero" ? "true" : undefined}
          data-window-index={index}
          key={scene.id}
          style={scene.media?.type === "image" ? { backgroundImage: `url(${scene.media.src})` } : undefined}
        >
          {scene.media?.type === "video" && <video className={styles.sceneVideo} src={scene.media.src} poster={scene.media.poster} autoPlay muted loop playsInline />}
          <span className={styles.sceneLabel}>{scene.label}</span>
        </div>
      ))}
      <div className={styles.softVeil} />
    </div>
  );
}
