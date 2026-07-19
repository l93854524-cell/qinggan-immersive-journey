export interface MediaSlot {
  image: string | null;
  video: string | null;
  alt: string;
}

export interface RouteAtlasGeometry {
  viewBox: string;
  path: string;
  points: readonly { day: number; x: number; y: number }[];
}

export const businessProfile = {
  companyName: null as string | null,
  contactPhone: null as string | null,
  contactWechat: null as string | null,
  serviceHours: null as string | null,
  registrationName: null as string | null,
};

export const pricingProfile = {
  currency: "CNY",
  priceCeiling: null as number | null,
  pricingNote: "人数与日期确认后展示预算封顶上限",
};

export const journeyDays = [
  { day: 1, place: "兰州", duration: "45–60 秒", title: "离开城市，旅行开始了", note: "你从熟悉的城市出发，穿过云层抵达兰州。城市的节奏慢慢退到身后，接下来的八天，从这里真正开始。", tone: "river", media: { image: null, video: null, alt: "兰州启程画面待补充" }, moments: ["出发", "穿过云层", "抵达兰州", "黄河之滨"] },
  { day: 2, place: "祁连山 · 张掖", duration: "约 90 秒", title: "第一次看见真正的西北", note: "你沿祁连山前往张掖，走进七彩丹霞。山体的颜色随着光线变化铺开，这是整段旅程第一次让人停下来认真看眼前的风景。", tone: "grass", media: { image: null, video: null, alt: "祁连山与张掖画面待补充" }, moments: ["祁连雪峰", "草原公路", "七彩丹霞", "落日山体"] },
  { day: 3, place: "嘉峪关 · 瓜州", duration: "约 90 秒", title: "向敦煌的路，从关城开始", note: "你经过嘉峪关与瓜州，关城、戈壁和不断向西的公路连续出现。西北不再只是风景，它开始有了跨越千年的时间感。", tone: "pass", media: { image: null, video: null, alt: "嘉峪关与瓜州画面待补充" }, moments: ["嘉峪关", "关城远望", "瓜州戈壁", "向西的路"] },
  { day: 4, place: "敦煌", duration: "约 90 秒", title: "在敦煌，看壁画与沙漠相遇", note: "你走进莫高窟或西千佛洞，再进入鸣沙山与月牙泉。洞窟、壁画和沙漠在同一天里相遇，让眼前的西北有了更长的故事。", tone: "dunhuang", media: { image: null, video: null, alt: "敦煌画面待补充" }, moments: ["洞窟入口", "壁画细节", "鸣沙山", "月牙泉"] },
  { day: 5, place: "柴达木 · 翡翠湖", duration: "约 2 分钟", title: "今天，窗外一路都在换风景", note: "你穿过当金山和柴达木盆地，看雪山与戈壁从车窗外掠过，再抵达翡翠湖和察尔汗盐湖。行驶距离很长，但每一段路都在把你带进更辽阔的西北。", tone: "jade", media: { image: null, video: null, alt: "柴达木与翡翠湖画面待补充" }, moments: ["当金山", "柴达木公路", "翡翠湖", "察尔汗盐湖"] },
  { day: 6, place: "茶卡 · 盐湖", duration: "约 75 秒", title: "先在茶卡，把天空看进湖里", note: "你先在茶卡盐湖看倒影，云和人都被水面轻轻接住。旅程开始慢下来，也更接近人在路上的真实感受。", tone: "salt", media: { image: null, video: null, alt: "茶卡盐湖画面待补充" }, moments: ["盐湖入口", "天空倒影", "远处的人", "白色湖面"] },
  { day: 7, place: "青海湖 · 牧场", duration: "约 90 秒", title: "青海湖，比照片更辽阔", note: "你来到青海湖边，沿湖感受水面、草原和远山一直延伸到视线尽头。风景很大，但你也终于有时间慢下来好好看它。", tone: "lake", media: { image: null, video: null, alt: "青海湖与牧场画面待补充" }, moments: ["湖岸初见", "沿湖公路", "草原牧场", "远山与水面"] },
  { day: 8, place: "门源 · 返程", duration: "45–60 秒", title: "带着一路的故事回家", note: "你从兰州返程，重新看见熟悉的城市。八天前陌生的地方已经变成照片、记忆和以后还会反复说起的一段经历。", tone: "home", media: { image: null, video: null, alt: "门源返程画面待补充" }, moments: ["门源田野", "最后一段路", "回到兰州", "带回的记忆"] },
] as const;

/**
 * 运营只在取得并核验路线坐标后填写 geometry。
 * 目前故意为 null：路线图册会保留完整界面，但不画一条伪精确公路。
 */
export const routeAtlas = {
  coordinateStatus: "路线坐标待确认",
  geometry: null as RouteAtlasGeometry | null,
} as const;

export const serviceProof = [
  { icon: "✦", title: "独立私享", body: "2–6 人独立用车，不与陌生人拼团。" },
  { icon: "◇", title: "专属用车", body: "司机只负责安全驾驶与车辆状态。" },
  { icon: "○", title: "旅行管家", body: "预约、入住、用餐与突发协调由一人承接。" },
  { icon: "△", title: "节奏可调", body: "在安全、预约与必要路程允许时调整停留。" },
] as const;
