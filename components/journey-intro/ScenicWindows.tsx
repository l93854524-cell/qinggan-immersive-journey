import type { RefObject } from "react";
import { MediaWorkstation } from "@/components/media/MediaWorkstation";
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
          data-reveal-direction={index % 2 === 0 ? "top" : "bottom"}
          key={scene.id}
          style={scene.media?.type === "image" ? { backgroundImage: `url(${scene.media.src})` } : undefined}
        >
          {scene.media?.type === "video" && <video className={styles.sceneVideo} src={scene.media.src} poster={scene.media.poster} autoPlay muted loop playsInline />}
          {!scene.media && <MediaWorkstation workstation="intro-window" label={`开场风景窗 · ${scene.label}`} need={scene.label} use={scene.role === "hero" ? "开场主窗，点击后铺满并进入旅程" : "开场侧窗，展开时建立路线地貌层次"} composition={scene.role === "hero" ? "16:9 横幅；道路位于下半部并留出中央标题空间" : "竖向裁切仍能识别地点；主体避开窗缝"} />}
          <span className={styles.sceneLabel}>{scene.label}</span>
        </div>
      ))}
      <div className={styles.softVeil} />
    </div>
  );
}
