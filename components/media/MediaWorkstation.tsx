import styles from "./mediaWorkstation.module.css";

interface MediaWorkstationProps {
  label: string; need: string; use: string; composition: string;
  kind?: "image" | "video"; testId?: string; workstation?: string;
}

export function MediaWorkstation({ label, need, use, composition, kind = "image", testId, workstation }: MediaWorkstationProps) {
  return <div className={styles.workstation} data-media-workstation={workstation} data-media-kind={kind} data-testid={testId}>
    <div className={styles.status}><span>MEDIA WORKSTATION</span><i>{kind === "video" ? "视频待接入" : "照片待接入"}</i></div>
    <strong>{label}</strong>
    <dl><div><dt>这里需要</dt><dd>{need}</dd></div><div><dt>画面用途</dt><dd>{use}</dd></div><div><dt>构图要求</dt><dd>{composition}</dd></div></dl>
  </div>;
}
