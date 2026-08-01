import type { ScenicScene } from "./types";

export const scenicScenes: ScenicScene[] = [
  { id: "grassland", role: "preview", label: "祁连雪山与草原", fallbackClass: "grassland", media: { type: "image", src: "/media/intro/01-grassland.png" } },
  { id: "desert", role: "preview", label: "鸣沙山沙漠", fallbackClass: "desert", media: { type: "image", src: "/media/intro/02-desert.png" } },
  { id: "hero", role: "hero", label: "兰州黄河与大桥", fallbackClass: "hero", media: { type: "image", src: "/media/intro/03-lanzhou-bridge.png" } },
  { id: "lake", role: "preview", label: "翡翠色盐湖", fallbackClass: "lake", media: { type: "image", src: "/media/intro/04-emerald-lake.png" } },
  { id: "culture", role: "preview", label: "青海湖岸与花田", fallbackClass: "culture", media: { type: "image", src: "/media/intro/05-lakeside.png" } },
];
