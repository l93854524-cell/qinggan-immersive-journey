export interface MediaSlot {
  image: string | null;
  video: string | null;
  alt: string;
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
  { day: 1, place: "兰州", title: "城市退到身后，辽阔开始出现", note: "从黄河之滨出发，让旅程慢慢进入西北的尺度。", tone: "river", media: { image: null, video: null, alt: "兰州启程画面待补充" } },
  { day: 2, place: "祁连山 · 张掖", title: "第一次看见真正的西北", note: "翻越山口，草原、雪峰和丹霞在同一天里依次出现。", tone: "grass", media: { image: null, video: null, alt: "祁连山与张掖画面待补充" } },
  { day: 3, place: "嘉峪关 · 瓜州", title: "风从关城吹向荒野", note: "沿着古老通道向西，边关与戈壁把时间拉得很长。", tone: "pass", media: { image: null, video: null, alt: "嘉峪关与瓜州画面待补充" } },
  { day: 4, place: "敦煌", title: "千年风沙，文明之光", note: "洞窟、壁画与沙漠相遇，历史不再只是书中的名字。", tone: "dunhuang", media: { image: null, video: null, alt: "敦煌画面待补充" } },
  { day: 5, place: "柴达木 · 翡翠湖", title: "窗外一路都在换风景", note: "穿过山口与无人地带，在矿物色湖泊旁停下脚步。", tone: "jade", media: { image: null, video: null, alt: "柴达木与翡翠湖画面待补充" } },
  { day: 6, place: "茶卡 · 盐湖", title: "天地之间只剩倒影", note: "把节奏放慢，等待光线和云层给出当天的答案。", tone: "salt", media: { image: null, video: null, alt: "茶卡盐湖画面待补充" } },
  { day: 7, place: "青海湖 · 牧场", title: "青海湖比照片更辽阔", note: "湖岸、风声和草地共同铺开旅程最舒展的一天。", tone: "lake", media: { image: null, video: null, alt: "青海湖与牧场画面待补充" } },
  { day: 8, place: "门源 · 返程", title: "带着一路的故事回家", note: "穿过田野与雪山余脉，把八天的辽阔慢慢收进记忆。", tone: "home", media: { image: null, video: null, alt: "门源返程画面待补充" } },
] as const;

export const serviceProof = [
  { icon: "✦", title: "独立私享", body: "2–6 人独立用车，不与陌生人拼团。" },
  { icon: "◇", title: "专属用车", body: "司机只负责安全驾驶与车辆状态。" },
  { icon: "○", title: "旅行管家", body: "预约、入住、用餐与突发协调由一人承接。" },
  { icon: "△", title: "节奏可调", body: "在安全、预约与必要路程允许时调整停留。" },
] as const;
