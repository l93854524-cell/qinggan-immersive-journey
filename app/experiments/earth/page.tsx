import { EarthExperience } from "@/components/earth/EarthExperience";
import styles from "./earth.module.css";

export default function EarthExperimentPage() {
  return (
    <main className={styles.page} aria-label="艺术化动态地球实验">
      <h1 className={styles.visuallyHidden}>艺术化动态地球</h1>
      <EarthExperience />
    </main>
  );
}
