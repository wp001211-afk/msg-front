export const dashboardStats = [
  { label: "全省藏品总量", value: "38,116", meta: "较上季度 +3.2%" },
  { label: "本年新增入库", value: "678", meta: "含征集与捐赠" },
  { label: "在办征集项目", value: "24", meta: "待审批 7 项" },
  { label: "当前借调批次", value: "12", meta: "逾期提醒 2 项" }
];

export const categoryStats = [
  { label: "绘画", value: 38116 },
  { label: "书法篆刻", value: 26300 },
  { label: "雕塑", value: 5632 },
  { label: "工艺美术", value: 2364 },
  { label: "文献图片", value: 12584 },
  { label: "摄影", value: 25630 },
  { label: "现代装置", value: 2395 },
  { label: "数字影像", value: 630 }
];

export const yearlyAcquisitionStats = [
  { label: "书画征集", value: 108 },
  { label: "重大题材", value: 10 },
  { label: "古代作品", value: 5 },
  { label: "陆俨少作品", value: 499 },
  { label: "沙孟海题字", value: 13 },
  { label: "馆藏文献", value: 15 },
  { label: "当代油画", value: 13 },
  { label: "许江飞鸿", value: 11 }
];

export const regionalRanking = [
  { key: 1, region: "杭州", total: 12680, growth: "8.5%" },
  { key: 2, region: "宁波", total: 9430, growth: "5.2%" },
  { key: 3, region: "温州", total: 8120, growth: "4.8%" },
  { key: 4, region: "嘉兴", total: 6710, growth: "6.0%" }
];

export const museumRanking = [
  { key: 1, museum: "浙江美术馆", projects: 12, outbound: 4 },
  { key: 2, museum: "杭州画院", projects: 9, outbound: 3 },
  { key: 3, museum: "宁波美术馆", projects: 7, outbound: 2 },
  { key: 4, museum: "温州美术馆", projects: 6, outbound: 2 }
];

export const quickActions = [
  {
    title: "新建征集项目",
    desc: "创建无偿捐赠、有偿捐赠、购买类征集档案。",
    path: "/acquisition/create"
  },
  {
    title: "新增藏品采集",
    desc: "录入新入库藏品基础信息、图像和定位信息。",
    path: "/storage/collection-create"
  },
  {
    title: "发起馆内调用",
    desc: "从已保存清单快速生成馆内调用审批。",
    path: "/collections/call"
  },
  {
    title: "查看逾期提醒",
    desc: "查看当前未归还、待盘点和异常预警批次。",
    path: "/storage/collection-maintenance"
  }
];

export const collections = [
  {
    id: "CP-2024-001",
    name: "钱塘江春色图",
    museumName: "浙江美术馆",
    category: "绘画",
    author: "许江",
    creationYear: "2017",
    acquisitionMethod: "捐赠",
    storageStatus: "在库",
    location: "一号库 A-03-02",
    securityLevel: "公开",
    source: "艺术家捐赠",
    size: "68cm x 138cm",
    material: "设色纸本",
    description: "以钱塘江春潮为主题的当代山水作品，用于馆内典藏研究和专题展陈。",
    inscription: "潮来天地青，春色入江城。",
    seal: "许江之印",
    research: "收录于《浙江当代美术作品研究》第二辑。",
    movements: [
      { time: "2024-05-03", event: "完成入库登记", operator: "库房管理员" },
      { time: "2024-08-12", event: "专题展临时出库", operator: "借展管理员" },
      { time: "2024-08-20", event: "展览结束重新入库", operator: "库房管理员" }
    ]
  },
  {
    id: "CP-2024-014",
    name: "江南园林册页",
    museumName: "杭州画院",
    category: "书画",
    author: "周沧米",
    creationYear: "1989",
    acquisitionMethod: "购买",
    storageStatus: "出库中",
    location: "二号库 B-06-04",
    securityLevel: "公开",
    source: "项目征集",
    size: "34cm x 26cm x 12开",
    material: "纸本册页",
    description: "系列册页作品，表现江南园林空间与诗意生活场景。",
    inscription: "烟雨楼台，曲水流觞。",
    seal: "周氏",
    research: "入选馆藏精品文献整理计划。",
    movements: [
      { time: "2024-02-18", event: "项目征集入库", operator: "征集专员" },
      { time: "2025-03-02", event: "馆际借展出库", operator: "库房管理员" }
    ]
  },
  {
    id: "CP-2023-078",
    name: "西湖长卷",
    museumName: "浙江美术馆",
    category: "绘画",
    author: "陆俨少",
    creationYear: "1978",
    acquisitionMethod: "无偿捐赠",
    storageStatus: "在库",
    location: "特藏库 T-01-01",
    securityLevel: "内部",
    source: "家属捐赠",
    size: "42cm x 860cm",
    material: "水墨纸本",
    description: "重要馆藏长卷，需加强借调审批和现状保护。",
    inscription: "湖山胜境，纸上烟岚。",
    seal: "俨少",
    research: "用于重大专题展与高等级学术研究。",
    movements: [
      { time: "2023-11-21", event: "完成鉴定评估", operator: "专家组" },
      { time: "2023-12-01", event: "正式收藏入库", operator: "库房管理员" }
    ]
  }
];

export const collectionCallSteps = [
  "填写申请",
  "选择调用清单",
  "上传函件",
  "提交审批",
  "上传协议与保单",
  "通知库房"
];

export const collectionCallTimeline = [
  { color: "blue", title: "申请创建", desc: "调用申请草稿已保存，待补充函件。" },
  { color: "orange", title: "待馆部审批", desc: "等待馆部领导审核调用必要性与时间安排。" },
  { color: "gray", title: "待上传协议", desc: "审批通过后上传外借协议和保险资料。" }
];

export const collectionCallRecords = [];

export const acquisitionProjects = [
  {
    key: 1,
    code: "浙美征2025年1号",
    name: "周沧米作品捐赠项目",
    manager: "王丽",
    method: "无偿捐赠",
    stage: "待入库",
    updatedAt: "2026-03-12"
  },
  {
    key: 2,
    code: "浙美征2025年4号",
    name: "重大历史题材征集项目",
    manager: "陈峰",
    method: "购买",
    stage: "主管部门审批中",
    updatedAt: "2026-03-09"
  },
  {
    key: 3,
    code: "浙美征2024年11号",
    name: "青年艺术家捐赠项目",
    manager: "张敏",
    method: "有偿捐赠",
    stage: "待签协议",
    updatedAt: "2026-03-06"
  }
];

export const acquisitionAttachments = [
  { key: 1, name: "专家鉴定评估意见表.pdf", type: "审批材料", status: "已上传" },
  { key: 2, name: "征集项目申报文本.pdf", type: "申报文本", status: "已上传" },
  { key: 3, name: "作品征集协议书.pdf", type: "协议材料", status: "待上传" },
  { key: 4, name: "捐赠证书扫描件.pdf", type: "归档材料", status: "待上传" }
];

export const acquisitionTimeline = [
  { color: "green", title: "立项申请完成", desc: "馆部审批通过，允许推进项目评估。", time: "2026-02-11" },
  { color: "green", title: "专家评估完成", desc: "已形成正式评估意见并扫描归档。", time: "2026-02-22" },
  { color: "blue", title: "主管部门审批中", desc: "等待省文化和旅游厅审批征集文本。", time: "2026-03-10" }
];

export const movementBatch = {
  batchCode: "CK-2026-018",
  relatedCall: "DY-2026-005",
  type: "藏品出库",
  status: "待交接表上传",
  expectedReturnDate: "2026-04-06",
  remindBeforeDays: 5
};

export const movementSteps = [
  { title: "提用人介绍信", done: true },
  { title: "身份证或指纹核验", done: true },
  { title: "委托书校验", done: false },
  { title: "出库清单确认", done: true },
  { title: "交接表上传", done: false },
  { title: "现状描述上传", done: false }
];

export const nonCollectionItems = [
  { key: 1, code: "NC-001", name: "木质包装箱", category: "包装物资", quantity: 16, area: "辅助库 A", status: "在库" },
  { key: 2, code: "NC-008", name: "展签支架", category: "展陈器材", quantity: 42, area: "辅助库 B", status: "部分借出" },
  { key: 3, code: "NC-013", name: "恒温运输箱", category: "运输设备", quantity: 6, area: "运输准备区", status: "维护中" }
];

export const storageAlerts = [
  { title: "即将逾期", value: 2, desc: "5 天内应归还的借调批次" },
  { title: "异常未入库", value: 1, desc: "超过预定时间仍未完成入库" },
  { title: "待盘点", value: 18, desc: "本月计划内藏品盘点数量" }
];

export const dailyTodos = [
  { title: "待审批进库申请", count: 3 },
  { title: "待填写库房日志", count: 1 },
  { title: "待处理环境预警", count: 2 }
];

export const inventoryTasks = [
  { key: 1, name: "2026 年第一季度盘点", progress: 72, difference: 1, owner: "李强" },
  { key: 2, name: "特藏库专项盘点", progress: 48, difference: 0, owner: "周婷" }
];

export const approvalEntries = [
  { key: 1, applicant: "王海", purpose: "作品消毒处理", visitDate: "2026-03-18", status: "待审批" },
  { key: 2, applicant: "张楠", purpose: "专题拍摄取件", visitDate: "2026-03-19", status: "已通过" }
];

export const allianceActivities = [
  { color: "blue", title: "联盟年度会议", desc: "回顾年度馆藏交流与借展成果。", time: "2026-02-22" },
  { color: "green", title: "青年策展人训练营", desc: "联合多馆开展展览策划培训活动。", time: "2026-01-16" },
  { color: "gray", title: "馆藏开放日", desc: "组织联盟单位开放典藏资源供研究人员参访。", time: "2025-12-11" }
];

export const culturalProducts = [
  { id: 1, title: "西湖长卷文创丝巾", partner: "浙江美术馆", tag: "可合作开发" },
  { id: 2, title: "馆藏印章笔记本", partner: "宁波美术馆", tag: "正在展示" },
  { id: 3, title: "江南园林系列明信片", partner: "杭州画院", tag: "接受联名申请" }
];

export const notices = {
  notice: [
    { key: 1, title: "关于 2026 年联盟馆藏开放日的通知", org: "联盟秘书处", date: "2026-03-15", status: "进行中" },
    { key: 2, title: "征集项目归档材料规范更新", org: "浙江美术馆", date: "2026-03-11", status: "已发布" }
  ],
  exhibition: [
    { key: 1, title: "山河入画：浙江近现代绘画展", org: "浙江美术馆", date: "2026-03-08", status: "展览中" },
    { key: 2, title: "海上风物：宁波馆藏摄影专题展", org: "宁波美术馆", date: "2026-03-02", status: "预告中" }
  ],
  exchange: [
    { key: 1, title: "馆际借展动态周报", org: "联盟秘书处", date: "2026-03-13", status: "更新" },
    { key: 2, title: "长三角文创合作申请受理名单", org: "杭州画院", date: "2026-03-05", status: "公示中" }
  ]
};
