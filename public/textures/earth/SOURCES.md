# 地球纹理来源

本目录只保存网页运行所需的压缩版本。原始文件保留在仓库的 `assets/phase-1/earth/`，生成参考图保留在本次 Codex 任务的 generated images 目录。

| 文件名 | 来源 | 授权或使用说明 | 原始链接 |
|---|---|---|---|
| `earth-day.webp` | NASA/GSFC Scientific Visualization Studio, *Equirectangular Projected Earth for LARGEST* | 使用 NASA SVS 为 Science On a Sphere 影片制作的带 CPC 云系艺术指导静帧，从 8192×4096 转换为 4096×2048 WebP；不暗示 NASA 背书。 | https://svs.gsfc.nasa.gov/3615/ |
| `earth-clear.webp` | NASA/GSFC Scientific Visualization Studio, *Equirectangular Projected Earth for LARGEST* | 与 `earth-day.webp` 配套的无云地表静帧，转换为 4096×2048 WebP，用于在 shader 中控制主云系密度。 | https://svs.gsfc.nasa.gov/3615/ |
| `earth-night.webp` | Three.js examples, planet textures | 来自 Three.js 官方示例资源，作为原型用途随 MIT 许可仓库分发；由项目内 `earth_night.jpg` 转为 2048×1024 WebP。 | https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets |
| `earth-normal.webp` | Three.js examples, planet textures | 来自 Three.js 官方示例资源，作为原型用途随 MIT 许可仓库分发；由项目内 `earth_normal.jpg` 转为 2048×1024 WebP。 | https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets |
| `earth-clouds.webp` | NASA/GSFC Scientific Visualization Studio, CPC Cloud Composite | 由同一 NASA SVS 作品的“带云”与“无云”2048×1024静帧做像素差分，生成透明 WebP，以便云层独立旋转。 | https://svs.gsfc.nasa.gov/3615/ |
| `earth-fallback.webp` | OpenAI 图像生成，本项目视觉参考 | 根据用户提供的视觉参考和本项目艺术方向生成，作为 WebGL 不可用时的静态备用图。不得单独冒充真实卫星影像。 | https://openai.com/policies/terms-of-use/ |

## 处理说明

- 白天地表使用 4K 等距柱状投影并保留电影静帧的主云系；2K 透明云层仅以低不透明度提供独立动态视差，其他运行纹理使用 2K。
- WebP 品质设置在 80-84 之间，避免首屏加载 8K 资源。
- 大气层由 GLSL Fresnel 效果生成，不依赖外部图片。
- 正式发布前应再次复核第三方示例纹理的上游来源和 NASA 使用指引。
