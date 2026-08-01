export interface MediaSlot {
  image: string | null;
  video: string | null;
  poster?: string | null;
  alt: string;
}

export interface JourneyMoment {
  label: string;
  note: string;
  alt: string;
  orientation: "landscape" | "portrait";
  image: string | null;
  video: string | null;
  poster: string | null;
  isDefault: boolean;
  credits: { author: string | null; commercialUse: string | null; attribution: string | null };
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

export const storyBlocks = [
  { id: "departure", days: [1], title: "离开城市，旅行开始了", note: "你从熟悉的城市出发，穿过云层抵达兰州。城市的节奏慢慢退到身后，接下来的八天，从这里真正开始。" },
  { id: "northwest-first-sight", days: [2], title: "第一次看见真正的西北", note: "你沿祁连山前往张掖，走进七彩丹霞。山体的颜色随着光线变化铺开，这是整段旅程第一次让人停下来认真看眼前的风景。" },
  { id: "time-deepens", days: [3, 4], title: "在敦煌，看壁画与沙漠相遇", note: "你经过嘉峪关与瓜州，走进莫高窟或西千佛洞，再进入鸣沙山与月牙泉。关城、洞窟和沙漠连续出现，西北不再只是风景，也有了跨越千年的时间感。" },
  { id: "changing-window", days: [5], title: "今天，窗外一路都在换风景", note: "你穿过当金山和柴达木盆地，看雪山与戈壁从车窗外掠过，再抵达翡翠湖和察尔汗盐湖。行驶距离很长，但每一段路都在把你带进更辽阔的西北。" },
  { id: "slow-down", days: [6, 7], title: "青海湖，比照片更辽阔", note: "你先在茶卡盐湖看倒影，再来到青海湖边，沿湖感受水面、草原和远山一直延伸到视线尽头。旅程在这里慢下来，也更接近人在路上的真实感受。" },
  { id: "return-home", days: [8], title: "带着一路的故事回家", note: "你从兰州返程，重新看见熟悉的城市。八天前陌生的地方已经变成照片、记忆和以后还会反复说起的一段经历。" },
] as const;

const moment = (day: number, label: string, index: number): JourneyMoment => ({
  label,
  note: `你在 Day ${day} 走到${label}，这一刻会在真实素材接入后完整呈现。`,
  alt: `Day ${day} 照片轨待放：${label}真实影像`,
  orientation: "landscape",
  image: null,
  video: null,
  poster: null,
  isDefault: index === 0,
  credits: { author: null, commercialUse: null, attribution: null },
});

const dayMoments = (day: number, labels: readonly string[]) => labels.map((label, index) => moment(day, label, index));

export const journeyDays = [
  { storyBlock: "departure", day: 1, place: "兰州", duration: "45–60 秒", title: storyBlocks[0].title, note: storyBlocks[0].note, tone: "river", media: { image: "/media/intro/03-lanzhou-bridge.png", video: null, poster: null, alt: "夕阳下的兰州黄河与城市大桥" }, moments: dayMoments(1, ["出发", "穿过云层", "抵达兰州", "黄河沿岸"]), anchors: [{ label: "兰州", moment: 2 }], conditions: [], serviceEvidence: "2–6 人独立私享单元，不与陌生人拼团。", credits: null },
  { storyBlock: "northwest-first-sight", day: 2, place: "祁连山 · 张掖", duration: "约 90 秒", title: storyBlocks[1].title, note: storyBlocks[1].note, tone: "grass", media: { image: null, video: null, poster: null, alt: "祁连山公路或张掖丹霞真实横幅影像待接入" }, moments: dayMoments(2, ["祁连雪峰", "草原公路", "七彩丹霞", "落日山体"]), anchors: [{ label: "七彩丹霞", moment: 2 }], conditions: ["游览效果受天气与当日开放窗口影响。"], serviceEvidence: null, credits: null },
  { storyBlock: "time-deepens", day: 3, place: "嘉峪关 · 瓜州", duration: "Day 3–4 · 前半", title: storyBlocks[2].title, note: storyBlocks[2].note, tone: "pass", media: { image: null, video: null, poster: null, alt: "嘉峪关、瓜州与向西公路真实横幅影像待接入" }, moments: dayMoments(3, ["嘉峪关关城", "关城远望", "瓜州戈壁", "向西公路"]), anchors: [{ label: "嘉峪关", moment: 0 }], conditions: [], serviceEvidence: null, credits: null, transitionAt: "DAY 04" },
  { storyBlock: "time-deepens", day: 4, place: "敦煌", duration: "Day 3–4 · 后半", title: storyBlocks[2].title, note: storyBlocks[2].note, tone: "dunhuang", media: { image: null, video: null, poster: null, alt: "敦煌洞窟外部、鸣沙山或月牙泉真实横幅影像待接入" }, moments: dayMoments(4, ["洞窟外部", "获授权的壁画细节", "鸣沙山", "月牙泉"]), anchors: [{ label: "莫高窟或西千佛洞", moment: 0, condition: true }, { label: "鸣沙山与月牙泉", moment: 2 }], conditions: ["莫高窟或西千佛洞以实际预约、开放和行程确认为准。", "洞窟内部或壁画影像仅在取得商业展示授权后接入。"], serviceEvidence: null, credits: null },
  { storyBlock: "changing-window", day: 5, place: "当金山 · 柴达木 · 翡翠湖 · 察尔汗", duration: "约 2 分钟", title: storyBlocks[3].title, note: storyBlocks[3].note, tone: "jade", media: { image: null, video: null, poster: null, alt: "柴达木车窗、公路或盐湖真实横幅视频待接入" }, moments: dayMoments(5, ["当金山", "柴达木公路", "翡翠湖", "察尔汗盐湖"]), anchors: [{ label: "翡翠湖", moment: 2 }, { label: "察尔汗盐湖", moment: 3 }], conditions: ["长途行驶时间与停留以当天道路、安全和预约条件为准。"], serviceEvidence: "司机专注安全驾驶；管家承接预约、入住与节奏协调。", credits: null },
  { storyBlock: "slow-down", day: 6, place: "茶卡盐湖", duration: "Day 6–7 · 前半", title: storyBlocks[4].title, note: storyBlocks[4].note, tone: "salt", media: { image: null, video: null, poster: null, alt: "茶卡盐湖水面与倒影真实横幅影像待接入" }, moments: dayMoments(6, ["盐湖入口", "天空倒影", "远处人物", "白色湖面"]), anchors: [{ label: "茶卡盐湖", moment: 1, condition: true }], conditions: ["倒影、水面状态与开放范围受当天风力、天气和景区安排影响。"], serviceEvidence: null, credits: null, transitionAt: "DAY 07" },
  { storyBlock: "slow-down", day: 7, place: "青海湖 · 牧场", duration: "Day 6–7 · 后半", title: storyBlocks[4].title, note: storyBlocks[4].note, tone: "lake", media: { image: null, video: null, poster: null, alt: "青海湖岸、沿湖公路与牧场真实横幅影像待接入" }, moments: dayMoments(7, ["青海湖岸", "沿湖公路", "草原牧场", "远山与水面"]), anchors: [{ label: "青海湖", moment: 0 }], conditions: ["在安全、预约和必要路程允许时调整停留节奏。"], serviceEvidence: null, credits: null },
  { storyBlock: "return-home", day: 8, place: "门源 · 兰州 · 返程", duration: "45–60 秒", title: storyBlocks[5].title, note: storyBlocks[5].note, tone: "home", media: { image: null, video: null, poster: null, alt: "门源田野、归途公路或回到兰州真实横幅影像待接入" }, moments: dayMoments(8, ["门源田野", "最后一段路", "回到兰州", "带回的记忆"]), anchors: [{ label: "兰州", moment: 2 }], conditions: [], serviceEvidence: null, credits: null },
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
