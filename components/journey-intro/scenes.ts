import type { ScenicScene } from "./types";

export const scenicScenes: ScenicScene[] = [
  { id: "grassland", role: "preview", label: "雪山与草原", fallbackClass: "grassland" },
  { id: "desert", role: "preview", label: "沙漠与雅丹", fallbackClass: "desert" },
  { id: "hero", role: "hero", label: "通向西北的公路", fallbackClass: "hero" },
  { id: "lake", role: "preview", label: "高原湖泊与晴空", fallbackClass: "lake" },
  { id: "culture", role: "preview", label: "敦煌人文与日落", fallbackClass: "culture" },
];
