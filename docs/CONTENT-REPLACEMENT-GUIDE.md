# 网站资料替换清单

网站结构、动效、行程、表单和状态页面已经与具体资料分开。后期补充资料时，优先修改 `content/siteContent.ts` 和 `components/journey-intro/scenes.ts`，不需要重写页面组件。

## 1. 公司与联系资料

在 `content/siteContent.ts` 的 `businessProfile` 填入：

- `companyName`：页面展示公司名
- `contactPhone`：联系电话
- `contactWechat`：顾问微信或企业微信说明
- `serviceHours`：服务时间
- `registrationName`：签约或收款主体名称

没有填入时，页面会明确显示方括号占位文字，不会伪造信息。

## 2. 价格资料

在 `pricingProfile` 填入：

- `priceCeiling`：当前人数和日期对应的预算封顶上限；正式接入后应由后端返回，不能长期写死在网页中。
- `pricingNote`：价格尚未生成时的解释。

网站不会显示“价格起”、倒计时或虚假余位。

## 3. 首页五景素材

在 `components/journey-intro/scenes.ts` 的五个场景中添加 `media`：

```ts
media: { type: "image", src: "/media/intro/hero.webp" }
```

或：

```ts
media: {
  type: "video",
  src: "/media/intro/hero.mp4",
  poster: "/media/intro/hero.webp",
}
```

推荐顺序：雪山草原、沙漠雅丹、主公路画面、湖泊晴空、敦煌人文。首页主画面和 Day 1 最好使用同一镜头或相邻镜头。

## 4. 八日旅程素材

在 `journeyDays` 每一天的 `media` 中填写：

```ts
media: {
  image: "/media/days/day-01.webp",
  video: "/media/days/day-01.mp4",
  alt: "画面内容的简短中文说明",
}
```

只填图片时直接显示图片；同时填视频时，图片作为封面。视频默认静音。建议桌面主画面使用 16:9 或更宽的横幅，手机端另行确认主体裁切位置。

## 5. 路线与方案资料

正式上线前还需提供：

- 八日真实路线坐标或路线图
- 车辆等级与车型说明
- 酒店等级、备选酒店与入住规则
- 服务包含和不包含
- 门票、预约、天气和开放条件
- 取消、退款和改期说明
- 短信服务、询价状态接口和支付服务参数

这些位置已经在路线总览、服务说明、需求回执、正式方案和付款入口中预留。

## 6. 素材交付建议

- 原图和原视频不要先通过聊天软件压缩。
- 每个文件名写明日期、地点、横竖屏和拍摄者。
- 视频保留原声轨，即使网页默认静音。
- 明确商业使用权、摄影师署名要求和人物肖像授权。
- 素材到齐后统一完成筛选、裁切、压缩、封面提取和页面放置。
