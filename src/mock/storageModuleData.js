export const storageOptions = {
  collectionCategoryOptions: ["绘画", "中国画含水墨画", "人物", "山水", "文献"],
  movementTypeOptions: ["调用", "修复", "展览", "征集"],
  directionOptions: ["出库", "入库"],
  approvalOptions: ["新增", "待审批", "审批中", "已完成", "已归档"],
  storageStatusOptions: ["在库", "申请中", "出库中", "已完成"]
};

export const collectionCatalogRows = [
  {
    key: "cc-1",
    name: "金松中国画尺八杭州认祖图",
    alias: "尺八杭州认祖图",
    category1: "绘画",
    category2: "中国画含水墨画",
    category3: "人物",
    category4: "",
    creationYear: "2004XXXX",
    material: "纸本",
    size: "画心：长 32 厘米；宽 200 厘米",
    weight: "＜1000g",
    source: "十届全国美展展览",
    cardText: "链接藏品卡",
    valueLevel: "一级",
    thumbTone: "gold",
    thumbLabel: "图",
    status: "申请中"
  },
  {
    key: "cc-2",
    name: "池沙鸿中国画浙南古山道",
    alias: "浙南古山道",
    category1: "绘画",
    category2: "中国画含水墨画",
    category3: "人物",
    category4: "",
    creationYear: "2004XXXX",
    material: "纸本",
    size: "画心：长 191 厘米；宽 180 厘米 外边：长 200 厘米；宽 189 厘米",
    weight: "1 - 50 kg",
    source: "十届全国美展展览",
    cardText: "链接藏品卡",
    valueLevel: "一级",
    thumbTone: "ink",
    thumbLabel: "图",
    status: "申请中"
  },
  {
    key: "cc-3",
    name: "叶必武中国画爽秋",
    alias: "爽秋",
    category1: "绘画",
    category2: "中国画含水墨画",
    category3: "人物",
    category4: "",
    creationYear: "XXXXXXXX",
    material: "纸本",
    size: "画心：长 175 厘米；宽 141 厘米 外边：长 205 厘米；宽 156 厘米",
    weight: "＜1000g",
    source: "十届全国美展展览",
    cardText: "链接藏品卡",
    valueLevel: "二级",
    thumbTone: "forest",
    thumbLabel: "图",
    status: "在库"
  },
  {
    key: "cc-4",
    name: "邓先仙中国画春",
    alias: "春",
    category1: "绘画",
    category2: "中国画含水墨画",
    category3: "人物",
    category4: "",
    creationYear: "2004XXXX",
    material: "纸本",
    size: "画心：长 37 厘米；宽 32 厘米",
    weight: "＜1000g",
    source: "十届全国美展展览",
    cardText: "链接藏品卡",
    valueLevel: "一级",
    thumbTone: "rose",
    thumbLabel: "图",
    status: "在库"
  },
  {
    key: "cc-5",
    name: "邓先仙中国画夏",
    alias: "夏",
    category1: "绘画",
    category2: "中国画含水墨画",
    category3: "人物",
    category4: "",
    creationYear: "2004XXXX",
    material: "纸本",
    size: "画心：长 37 厘米；宽 32 厘米",
    weight: "＜1000g",
    source: "十届全国美展展览",
    cardText: "链接藏品卡",
    valueLevel: "二级",
    thumbTone: "gold",
    thumbLabel: "图",
    status: "申请中"
  }
];

export const collectionListRows = collectionCatalogRows.map((item, index) => ({
  key: `list-${item.key}`,
  listNo: `QD202603${index + 11}`,
  name: item.name,
  category: item.category1,
  author: "馆藏资源部",
  createdAt: `2026-03-${10 + index}`,
  status: index % 2 === 0 ? "已保存" : "待补充",
  count: index + 1
}));

export const collectionOutboundRows = [
  {
    key: "co-1",
    number: "ZJMSGCK20260309002",
    type: "调用",
    transferOrg: "浙江美术馆",
    transferPerson: "张黛儿",
    receiveDept: "",
    receiveOrg: "刘海粟美术馆",
    receiver: "张黛儿",
    reason: "“刘海粟与颜文樑艺术大展”调用",
    actionAt: "2026-03-11",
    expectAt: "2026-05-10",
    note: "藏品 4 件",
    status: "已完成"
  },
  {
    key: "co-2",
    number: "ZJMSGCK20260126001",
    type: "调用",
    transferOrg: "浙江美术馆",
    transferPerson: "张黛儿",
    receiveDept: "",
    receiveOrg: "浙江文学馆",
    receiver: "张黛儿",
    reason: "“永恒的黄金时代——丰子恺文学展”调用",
    actionAt: "2026-01-12",
    expectAt: "2026-04-16",
    note: "6 件",
    status: "已完成"
  },
  {
    key: "co-3",
    number: "ZJMSGCK20260126002",
    type: "调用",
    transferOrg: "浙江美术馆",
    transferPerson: "张黛儿",
    receiveDept: "展览部",
    receiveOrg: "浙江美术馆",
    receiver: "任书韬",
    reason: "透明之境·马耳他与荷兰展览调用",
    actionAt: "",
    expectAt: "2026-07-31",
    note: "馆内调用",
    status: "新增"
  }
];

export const collectionInboundRows = [
  {
    key: "ci-1",
    number: "ZJMSGLK20260304002",
    type: "调用",
    transferOrg: "杭州国画院",
    transferPerson: "张黛儿",
    receiveOrg: "浙江美术馆",
    receiver: "张黛儿",
    reason: "“满堂春色-丙午新春中堂楹联展”撤展",
    manager: "",
    actionAt: "2026-03-04",
    note: "1 件",
    status: "已完成"
  },
  {
    key: "ci-2",
    number: "ZJMSGLK20260304001",
    type: "调用",
    transferOrg: "浙江省文史研究馆",
    transferPerson: "张黛儿",
    receiveOrg: "浙江美术馆",
    receiver: "张黛儿",
    reason: "青山行不尽--唐诗之路艺术展第五回：大运河诗路艺术展撤展",
    manager: "",
    actionAt: "2026-03-04",
    note: "7 件",
    status: "已完成"
  },
  {
    key: "ci-3",
    number: "ZJMSGLK20260107001",
    type: "调用",
    transferOrg: "安徽省美术馆",
    transferPerson: "朱春晖",
    receiveOrg: "浙江美术馆",
    receiver: "张黛儿",
    reason: "吴冠生作品展撤展",
    manager: "",
    actionAt: "2026-01-07",
    note: "3 件",
    status: "已完成"
  }
];

export const movementArchiveRows = collectionInboundRows.map((item) => ({
  key: `archive-${item.key}`,
  direction: "入库",
  number: item.number,
  type: item.type,
  reason: item.reason,
  transferOrg: item.transferOrg,
  transferPerson: item.transferPerson,
  receiveOrg: item.receiveOrg,
  receiver: item.receiver,
  actionAt: item.actionAt,
  note: item.note
}));

export const attachmentRows = [
  { key: "att-1", number: "ZJMSGCK20260309002", applicant: "张黛儿", status: "待补附件", files: 1, updatedAt: "2026-03-11" },
  { key: "att-2", number: "ZJMSGLK20260304002", applicant: "张黛儿", status: "已补齐", files: 3, updatedAt: "2026-03-15" },
  { key: "att-3", number: "ZJMSGXF20250109001", applicant: "测试人员1", status: "审批中", files: 2, updatedAt: "2026-03-21" }
];

export const collectionRepairRows = [
  {
    key: "cr-1",
    number: "ZJMSGXF20250109001",
    projectName: "纸本人物修复项目",
    applicant: "测试人员1",
    direction: "出库",
    name: "池沙鸿中国画浙南古山道",
    code: "2",
    category1: "绘画",
    category2: "中国画含水墨画",
    category3: "人物",
    material: "纸本",
    size: "画心：长 191 厘米；宽 180 厘米",
    status: "新增"
  },
  {
    key: "cr-2",
    number: "ZJMSGXF20250121002",
    projectName: "卷轴稳定性修复",
    applicant: "黄松清",
    direction: "入库",
    name: "流动美术馆馆藏书法作品展作品",
    code: "4",
    category1: "书法",
    category2: "纸本",
    category3: "轴",
    material: "纸本",
    size: "纵 148 厘米；横 52 厘米",
    status: "审批中"
  }
];

export const collectionRepairArchiveRows = collectionRepairRows.map((item, index) => ({
  ...item,
  key: `cra-${item.key}`,
  archivedAt: `2026-03-${18 + index}`,
  status: index === 0 ? "已归档" : "审批中"
}));

export const nonCollectionRows = [
  {
    key: "nc-1",
    name: "许江油画作品6-1",
    category1: "绘画",
    category2: "油画含丙烯画",
    category3: "",
    creationYear: "",
    material: "",
    size: "",
    count: 1,
    sourceName: "许江寄存",
    cardText: "链接藏品卡",
    thumbTone: "plain",
    thumbLabel: "图",
    status: "在库"
  },
  {
    key: "nc-2",
    name: "许江油画作品6-2",
    category1: "绘画",
    category2: "油画含丙烯画",
    category3: "",
    creationYear: "",
    material: "",
    size: "",
    count: 1,
    sourceName: "许江寄存",
    cardText: "链接藏品卡",
    thumbTone: "plain",
    thumbLabel: "图",
    status: "在库"
  },
  {
    key: "nc-3",
    name: "许江油画作品6-6",
    category1: "绘画",
    category2: "油画含丙烯画",
    category3: "",
    creationYear: "",
    material: "",
    size: "",
    count: 3,
    sourceName: "许江寄存",
    cardText: "链接藏品卡",
    thumbTone: "plain",
    thumbLabel: "图",
    status: "在库"
  }
];

export const nonCollectionApplyRows = [
  {
    key: "na-1",
    number: "FZRK20260325001",
    reason: "临展物料集中入库",
    innerDept: "展览部",
    outerOrg: "浙江文学馆",
    transferPerson: "张黛儿",
    receiveOrg: "浙江美术馆",
    receiver: "张黛儿",
    area: "A 区",
    actionAt: "2026-03-25",
    status: "新增"
  },
  {
    key: "na-2",
    number: "FZCK20260322002",
    reason: "外借运输箱出库",
    innerDept: "公共拓展部",
    outerOrg: "刘海粟美术馆",
    transferPerson: "黄松清",
    receiveOrg: "刘海粟美术馆",
    receiver: "任书韬",
    area: "运输区",
    actionAt: "2026-03-22",
    status: "审批中"
  }
];

export const nonCollectionMovementRows = [
  {
    key: "nm-1",
    number: "ZJMSGLK20210111003",
    type: "申请",
    reason: "南山138项目材料维度的边界展拟捐赠",
    transferOrg: "",
    transferPerson: "贾润萱",
    receiveOrg: "浙江美术馆",
    receiver: "张黛儿",
    manager: "",
    actionAt: "2020-12-11",
    note: "U 盘附收藏证书",
    status: "已完成"
  },
  {
    key: "nm-2",
    number: "ZJMSGLK20201218004",
    type: "申请",
    reason: "潘长臻展拟征集和备展",
    transferOrg: "展览部",
    transferPerson: "周蕴智",
    receiveOrg: "浙江美术馆",
    receiver: "张黛儿",
    manager: "",
    actionAt: "2020-12-16",
    note: "作品 142 件",
    status: "已完成"
  }
];

export const nonCollectionRepairRows = [
  {
    key: "nr-1",
    number: "FZXF20260321001",
    projectName: "展签支架修复项目",
    applicant: "测试人员1",
    direction: "出库",
    name: "展签支架",
    code: "NC-008",
    category1: "展陈器材",
    category2: "金属件",
    category3: "",
    material: "合金",
    size: "72cm x 28cm",
    status: "新增"
  },
  {
    key: "nr-2",
    number: "FZXF20260318002",
    projectName: "恒温运输箱维护项目",
    applicant: "周蕴智",
    direction: "入库",
    name: "恒温运输箱",
    code: "NC-013",
    category1: "运输设备",
    category2: "箱体",
    category3: "",
    material: "复合材料",
    size: "130cm x 90cm",
    status: "审批中"
  }
];

export const templateDownloads = [
  { key: "tpl-1", title: "藏品出入库交接表", type: "交接表", desc: "用于办理藏品出库与入库时的交接确认。" },
  { key: "tpl-2", title: "重要藏品交接现状描述表", type: "现状描述", desc: "重点记录重要藏品交接前后的现状与附图。" },
  { key: "tpl-3", title: "非藏品出入库交接表", type: "交接表", desc: "适用于展陈器材、包装箱等非藏品物资的交接。" },
  { key: "tpl-4", title: "重要非藏品交接现状描述表", type: "现状描述", desc: "用于重要非藏品物资现状描述与附件上传。" }
];

export const storageColumns = {
  collection: [
    { title: "序", key: "index", width: 60, slot: "indexCell", fixed: "left" },
    { title: "藏品名称", dataIndex: "name", width: 180 },
    { title: "原名", dataIndex: "alias", width: 150 },
    { title: "类别一级", dataIndex: "category1", width: 110 },
    { title: "类别二级", dataIndex: "category2", width: 120 },
    { title: "类别三级", dataIndex: "category3", width: 100 },
    { title: "类别四级", dataIndex: "category4", width: 100 },
    { title: "创作年代", dataIndex: "creationYear", width: 100 },
    { title: "质地", dataIndex: "material", width: 90 },
    { title: "尺寸", dataIndex: "size", width: 240 },
    { title: "质量", dataIndex: "weight", width: 110 },
    { title: "藏品卡", dataIndex: "cardText", width: 90, slot: "linkCell" },
    { title: "价值级别", dataIndex: "valueLevel", width: 100, slot: "valueCell" },
    { title: "图片", dataIndex: "thumbLabel", width: 100, slot: "imageCell" },
    { title: "库存状态", dataIndex: "status", width: 90, slot: "statusCell" }
  ],
  collectionMovement: [
    { title: "序", key: "index", width: 60, slot: "indexCell", fixed: "left" },
    { title: "单号", dataIndex: "number", width: 180 },
    { title: "类型", dataIndex: "type", width: 80, slot: "directionCell" },
    { title: "移交单位", dataIndex: "transferOrg", width: 120 },
    { title: "移交人", dataIndex: "transferPerson", width: 100 },
    { title: "接收部门", dataIndex: "receiveDept", width: 120 },
    { title: "接收单位", dataIndex: "receiveOrg", width: 120 },
    { title: "接收人", dataIndex: "receiver", width: 100 },
    { title: "原因", dataIndex: "reason", width: 260 },
    { title: "办理时间", dataIndex: "actionAt", width: 110 },
    { title: "预计入库时间", dataIndex: "expectAt", width: 130 },
    { title: "备注", dataIndex: "note", width: 140 },
    { title: "状态", dataIndex: "status", width: 100, slot: "statusCell" }
  ],
  movementArchive: [
    { title: "序", key: "index", width: 60, slot: "indexCell" },
    { title: "单号", dataIndex: "number", width: 180 },
    { title: "类型", dataIndex: "type", width: 90, slot: "directionCell" },
    { title: "入/出库", dataIndex: "direction", width: 90, slot: "directionCell" },
    { title: "原因", dataIndex: "reason", width: 340 },
    { title: "移交单位", dataIndex: "transferOrg", width: 140 },
    { title: "移交人", dataIndex: "transferPerson", width: 110 },
    { title: "接收单位", dataIndex: "receiveOrg", width: 140 },
    { title: "接收人", dataIndex: "receiver", width: 110 },
    { title: "时间", dataIndex: "actionAt", width: 120 },
    { title: "备注", dataIndex: "note", width: 220 }
  ],
  attachment: [
    { title: "序", key: "index", width: 60, slot: "indexCell" },
    { title: "单号", dataIndex: "number", width: 180 },
    { title: "申请人", dataIndex: "applicant", width: 120 },
    { title: "状态", dataIndex: "status", width: 110, slot: "approvalCell" },
    { title: "已补附件数", dataIndex: "files", width: 120 },
    { title: "最近更新", dataIndex: "updatedAt", width: 140 }
  ],
  repair: [
    { title: "序", key: "index", width: 60, slot: "indexCell" },
    { title: "单号", dataIndex: "number", width: 180 },
    { title: "项目名称", dataIndex: "projectName", width: 180 },
    { title: "项目申请人", dataIndex: "applicant", width: 120 },
    { title: "出/入库", dataIndex: "direction", width: 90, slot: "directionCell" },
    { title: "藏品名称", dataIndex: "name", width: 180 },
    { title: "藏品编号", dataIndex: "code", width: 100 },
    { title: "类别一级", dataIndex: "category1", width: 110 },
    { title: "类别二级", dataIndex: "category2", width: 120 },
    { title: "类别三级", dataIndex: "category3", width: 100 },
    { title: "质地", dataIndex: "material", width: 90 },
    { title: "尺寸", dataIndex: "size", width: 180 },
    { title: "状态", dataIndex: "status", width: 100, slot: "approvalCell" }
  ],
  nonCollection: [
    { title: "序", key: "index", width: 60, slot: "indexCell", fixed: "left" },
    { title: "非藏品名称", dataIndex: "name", width: 180 },
    { title: "类别一级", dataIndex: "category1", width: 120 },
    { title: "类别二级", dataIndex: "category2", width: 140 },
    { title: "类别三级", dataIndex: "category3", width: 120 },
    { title: "创作年代", dataIndex: "creationYear", width: 100 },
    { title: "质地", dataIndex: "material", width: 90 },
    { title: "尺寸(cm)", dataIndex: "size", width: 180 },
    { title: "实际数量", dataIndex: "count", width: 90 },
    { title: "非藏品来源", dataIndex: "sourceName", width: 140 },
    { title: "藏品卡", dataIndex: "cardText", width: 90, slot: "linkCell" },
    { title: "图片", dataIndex: "thumbLabel", width: 100, slot: "imageCell" },
    { title: "库存状态", dataIndex: "status", width: 90, slot: "statusCell" }
  ],
  nonCollectionApply: [
    { title: "序", key: "index", width: 60, slot: "indexCell" },
    { title: "申请单号", dataIndex: "number", width: 180 },
    { title: "入库原因", dataIndex: "reason", width: 220 },
    { title: "移交部门(馆内)", dataIndex: "innerDept", width: 150 },
    { title: "移交单位(馆外)", dataIndex: "outerOrg", width: 150 },
    { title: "移交人", dataIndex: "transferPerson", width: 110 },
    { title: "接收单位", dataIndex: "receiveOrg", width: 130 },
    { title: "接收人", dataIndex: "receiver", width: 110 },
    { title: "库房区域", dataIndex: "area", width: 120 },
    { title: "入库时间", dataIndex: "actionAt", width: 120 },
    { title: "状态", dataIndex: "status", width: 100, slot: "approvalCell" }
  ],
  nonCollectionArchive: [
    { title: "序", key: "index", width: 60, slot: "indexCell" },
    { title: "入库单号", dataIndex: "number", width: 180 },
    { title: "类型", dataIndex: "type", width: 80, slot: "directionCell" },
    { title: "入库原因", dataIndex: "reason", width: 280 },
    { title: "移交单位", dataIndex: "transferOrg", width: 160 },
    { title: "移交人", dataIndex: "transferPerson", width: 100 },
    { title: "接收单位", dataIndex: "receiveOrg", width: 120 },
    { title: "接收人", dataIndex: "receiver", width: 100 },
    { title: "库房管理员", dataIndex: "manager", width: 120 },
    { title: "入库时间", dataIndex: "actionAt", width: 120 },
    { title: "备注", dataIndex: "note", width: 220 },
    { title: "状态", dataIndex: "status", width: 100, slot: "statusCell" }
  ],
  template: [
    { title: "序", key: "index", width: 60, slot: "indexCell" },
    { title: "模板名称", dataIndex: "title", width: 220 },
    { title: "类型", dataIndex: "type", width: 120 },
    { title: "说明", dataIndex: "desc" }
  ]
};

export const storageFilters = {
  collectionBase: [
    { key: "name", label: "藏品名称", type: "input", placeholder: "输入关键字" },
    { key: "category1", label: "藏品类别", type: "select", placeholder: "点击选择", options: storageOptions.collectionCategoryOptions },
    { key: "creationYear", label: "创作年代", type: "range", placeholders: ["yyyymm", "yyyymm"] },
    { key: "source", label: "来源", type: "input", placeholder: "输入关键字" }
  ],
  archive: [
    { key: "direction", label: "出/入库", type: "select", placeholder: "请选择", options: storageOptions.directionOptions },
    { key: "number", label: "单号", type: "input", placeholder: "输入关键字" },
    { key: "type", label: "类型", type: "select", placeholder: "请选择类型", options: storageOptions.movementTypeOptions },
    { key: "actionAt", label: "年代", type: "input", placeholder: "请输入年份或月份" }
  ],
  repair: [
    { key: "direction", label: "出/入库", type: "select", placeholder: "请选择出/入库", options: storageOptions.directionOptions },
    { key: "status", label: "审批状态", type: "select", placeholder: "请选择", options: storageOptions.approvalOptions },
    { key: "number", label: "单号", type: "input", placeholder: "输入关键词" }
  ],
  nonCollectionBase: [
    { key: "name", label: "非藏品名称", type: "input", placeholder: "输入关键字" },
    { key: "category1", label: "类别", type: "select", placeholder: "点击选择", options: ["绘画", "展陈器材", "运输设备"] },
    { key: "creationYear", label: "创作年代", type: "range", placeholders: ["yyyymm", "yyyymm"] },
    { key: "sourceName", label: "非藏品来源", type: "input", placeholder: "输入关键字" },
    { key: "registerNo", label: "登记号", type: "input", placeholder: "输入关键词" },
    { key: "status", label: "库存状态", type: "select", placeholder: "请选择", options: storageOptions.storageStatusOptions }
  ]
};

export const storageDialogs = {
  collectionRepairOutbound: {
    title: "出库申请",
    steps: ["组建修复档案", "审批流程", "通知库房管理员"],
    primaryText: "下一步"
  },
  collectionRepairInbound: {
    title: "入库申请",
    steps: ["填写申请单", "审批流程", "通知库房管理员"],
    primaryText: "下一步"
  },
  nonCollectionInboundApply: {
    title: "入库申请",
    steps: ["填写申请单", "审批流程", "通知库房管理员"],
    primaryText: "下一步"
  },
  nonCollectionOutboundApply: {
    title: "出库申请",
    steps: ["组建修复档案", "审批流程", "通知库房管理员"],
    primaryText: "下一步"
  }
};
