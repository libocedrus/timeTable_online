export const DURATIONS = {
  plant: [
    { value: 3600, label: "1小时" },
    { value: 21600, label: "6小时" },
    { value: 28800, label: "8小时" },
    { value: 43200, label: "12小时" },
    { value: 57600, label: "16小时" },
    { value: 115200, label: "32小时" }
  ],
  ani: [
    { value: 3600, label: "1小时" },
    { value: 21600, label: "6小时" },
    { value: 28800, label: "8小时" },
    { value: 43200, label: "12小时" },
    { value: 57600, label: "16小时" },
    { value: 115200, label: "32小时" }
  ],
  fish: [
    { value: 3600, label: "1小时" },
    { value: 21600, label: "6小时" },
    { value: 28800, label: "8小时" },
    { value: 43200, label: "12小时" },
    { value: 57600, label: "16小时" },
    { value: 115200, label: "32小时" }
  ],
  mach: [
    { value: 3600, label: "1小时" },
    { value: 21600, label: "6小时" },
    { value: 28800, label: "8小时" },
    { value: 43200, label: "12小时" },
    { value: 57600, label: "16小时" },
    { value: 115200, label: "32小时" }
  ]
};

export const MODULES = [
  {
    key: "plant",
    title: "植物",
    theme: "veg",
    desc: "保留首次与中途两种浇水时间表，并继续提供 5 天统计。"
  },
  {
    key: "ani",
    title: "动物",
    theme: "ani",
    desc: "保留投喂、助产与保护结束时刻计算，移除提醒与进度条。"
  },
  {
    key: "fish",
    title: "鱼",
    theme: "fish",
    desc: "保留投喂、可钓鱼与保护结束时刻计算，结果更适合手机查看。"
  },
  {
    key: "mach",
    title: "加工器",
    theme: "mach",
    desc: "保留开始与收获时刻计算，并保留 5 天循环统计。"
  }
];
