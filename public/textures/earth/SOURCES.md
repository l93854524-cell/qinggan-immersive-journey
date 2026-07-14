# 地球纹理来源

本目录只保存网页运行所需的压缩版本。原始文件保留在仓库的 `assets/phase-1/earth/`，生成参考图保留在本次 Codex 任务的 generated images 目录。

| 文件名 | 来源 | 授权或使用说明 | 原始链接 |
|---|---|---|---|
| `earth-day.webp` | NASA Earth Observatory, Blue Marble | NASA 影像通常可用于教育和信息用途；不得暗示 NASA 背书，发布时遵守 NASA Media Usage Guidelines。由项目内 `earth_day.jpg` 缩放并压缩为 4096×2048 WebP。 | https://visibleearth.nasa.gov/collection/1484/blue-marble |
| `earth-night.webp` | Three.js examples, planet textures | 来自 Three.js 官方示例资源，作为原型用途随 MIT 许可仓库分发；由项目内 `earth_night.jpg` 转为 2048×1024 WebP。 | https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets |
| `earth-normal.webp` | Three.js examples, planet textures | 来自 Three.js 官方示例资源，作为原型用途随 MIT 许可仓库分发；由项目内 `earth_normal.jpg` 转为 2048×1024 WebP。 | https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets |
| `earth-clouds.webp` | 本项目从 NASA Blue Marble 白天地表衍生 | 从 `earth-day.webp` 中提取低饱和高亮区域并模糊，生成 2048×1024 透明 WebP。仅用于原型云层，不声称是独立或实时卫星云图；沿用 NASA Media Usage Guidelines。 | https://www.nasa.gov/nasa-brand-center/images-and-media/ |
| `earth-fallback.webp` | OpenAI 图像生成，本项目视觉参考 | 根据用户提供的视觉参考和本项目艺术方向生成，作为 WebGL 不可用时的静态备用图。不得单独冒充真实卫星影像。 | https://openai.com/policies/terms-of-use/ |

## 处理说明

- 白天地表使用 4K 等距柱状投影，其他运行纹理使用 2K。
- WebP 品质设置在 80-84 之间，避免首屏加载 8K 资源。
- 大气层由 GLSL Fresnel 效果生成，不依赖外部图片。
- 正式发布前应再次复核第三方示例纹理的上游来源和 NASA 使用指引。
