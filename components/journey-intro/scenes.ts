import type { ScenicScene } from "./types";

export const scenicScenes: ScenicScene[] = [
  { id: "grassland", role: "preview", label: "祁连雪山与草原公路", fallbackClass: "grassland" },
  { id: "desert", role: "preview", label: "鸣沙山与月牙泉", fallbackClass: "desert" },
  { id: "hero", role: "hero", label: "青甘公路向远山延伸", fallbackClass: "hero" },
  { id: "lake", role: "preview", label: "青海湖与高原晴空", fallbackClass: "lake" },
  { id: "culture", role: "preview", label: "敦煌洞窟外景与日落", fallbackClass: "culture" },
];
