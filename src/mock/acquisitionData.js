const STORAGE_KEY = "zj-art-acquisition-projects";
const DELETED_STORAGE_KEY = "zj-art-acquisition-projects-deleted";

export const acquisitionWorkflowSteps = [
  "组建征集档案",
  "上传专家意见表",
  "审批流程",
  "上传捐赠证书",
  "上传论证费发放表",
  "通知库房管理员"
];

export const acquisitionMethodOptions = ["旧藏", "购买", "无偿捐赠", "有偿捐赠", "拨交", "移交", "交换", "其他"];
export const acquisitionAgreementMethods = ["购买", "有偿捐赠", "交换", "其他"];

export function isFreeAcquisitionMethod(method) {
  return method === "无偿捐赠";
}

export function isAgreementAcquisitionMethod(method) {
  return acquisitionAgreementMethods.includes(method);
}

export function isZeroBudgetAcquisitionMethod(method) {
  return !isAgreementAcquisitionMethod(method);
}

export const acquisitionFlowBlueprints = {
  common: [
    "填写项目名称（填写全称）",
    "选择项目编号（电脑自动选择）",
    "填写项目负责人",
    "填写项目简介",
    "填写相关单位/个人简介",
    "填写征集方案（无偿捐赠不需要填写）"
  ],
  free: [
    "下载《浙江美术馆捐赠作品征集项目专家鉴定评估意见表》",
    "专家签署后扫描上传，作为审批附件提交馆部审批",
    "填报《浙江美术馆无偿捐赠作品征集项目审批表》",
    "制作捐赠证书并录入证书系统，向捐赠者颁发",
    "制作论证费发放单并上传签收材料",
    "整理纸质版和电子档案，向档案管理员移交",
    "通知库房管理员，将审批结束后的作品入库"
  ],
  paid: [
    "立项申请，填写《浙江美术馆藏品征集立项申请表》",
    "组织相关专家对征集作品进行鉴定评估并形成意见",
    "填报《浙江美术馆藏品征集项目申报文本》并履行审批",
    "上传审批后的申报文本扫描件",
    "下载《浙江美术馆作品征集协议书》空白模板并签署",
    "上传签章后的征集协议书扫描件",
    "制作捐赠证书并录入证书系统，向捐赠者颁发",
    "制作论证费发放单并上传签收材料",
    "整理纸质版和电子档案，向档案管理员移交",
    "通知库房管理员，将审批结束后的作品入库"
  ]
};

const baseAcquisitionProjects = [
  {
    code: "ZJMSGJ2026001",
    name: "周沧米作品捐赠项目",
    manager: "王丽",
    department: "征集业务部",
    method: "无偿捐赠",
    projectIntro: "围绕周沧米代表性册页与手稿开展无偿捐赠征集，补充近现代书画专题研究序列。",
    donorIntro: "周沧米家属代表与作品保管人联合捐赠，长期支持馆藏研究与公共教育。",
    plan: "",
    currentTask: "等待馆部审核无偿捐赠审批表",
    stage: "审批流程",
    approvalStatus: "待审核",
    archiveStatus: "整理中",
    updatedAt: "2026-03-22",
    createdAt: "2026-03-05",
    expectedStorageAt: "2026-04-08",
    stepIndex: 2,
    collectionCount: 4,
    totalBudget: "0 元",
    expertLeader: "陈晓峰",
    storageManager: "张颖儿",
    sponsor: "浙江美术馆",
    sourceType: "馆内发起",
    approvalNode: "馆部审批",
    artworks: [
      { key: 1, name: "江南园林册页", category: "中国画", author: "周沧米", size: "34cm x 26cm x 12开", year: "1989", form: "册页", source: "家属捐赠", quantity: 1, image: "有" },
      { key: 2, name: "花鸟写生稿", category: "中国画", author: "周沧米", size: "48cm x 69cm", year: "1991", form: "镜片", source: "家属捐赠", quantity: 2, image: "有" },
      { key: 3, name: "题跋手稿", category: "文献", author: "周沧米", size: "29cm x 21cm", year: "1990", form: "手稿", source: "家属捐赠", quantity: 1, image: "无" }
    ],
    attachments: [
      { key: 1, type: "专家意见表", name: "周沧米项目专家评估意见表.pdf", ext: "pdf", size: "1.8 MB", status: "已上传" },
      { key: 2, type: "审批表", name: "无偿捐赠审批表.pdf", ext: "pdf", size: "1.2 MB", status: "待审核" },
      { key: 3, type: "拟征集作品附件", name: "作品清单及照片.zip", ext: "zip", size: "36 MB", status: "已上传" }
    ],
    approvalLogs: [
      { key: 1, node: "组建征集档案", owner: "王丽", status: "完成", opinion: "基础信息、作品清单和附件已建档。", time: "2026-03-05" },
      { key: 2, node: "上传专家意见表", owner: "陈晓峰", status: "完成", opinion: "专家组一致建议纳入馆藏。", time: "2026-03-12" },
      { key: 3, node: "审批流程", owner: "馆部负责人", status: "处理中", opinion: "待补充捐赠人身份证明复印件。", time: "2026-03-22" }
    ],
    timeline: [
      { color: "blue", title: "项目建档完成", desc: "已完成项目编号生成与基础信息录入。", time: "2026-03-05" },
      { color: "green", title: "专家意见表上传", desc: "专家签署意见表并作为审批附件上传。", time: "2026-03-12" },
      { color: "orange", title: "馆部审批中", desc: "等待馆部负责人确认捐赠审批表及附件。", time: "2026-03-22" }
    ]
  },
  {
    code: "ZJMSGJ2026002",
    name: "重大历史题材征集项目",
    manager: "陈峰",
    department: "征集业务部",
    method: "购买",
    projectIntro: "围绕浙江重大历史题材创作脉络，征集一组标志性主题创作作品。",
    donorIntro: "项目拟与创作单位及作者团队签署正式征集协议。",
    plan: "拟分两批完成专家评估、申报文本审批和协议签署，并同步准备入库资料。",
    currentTask: "等待省级主管部门审批申报文本",
    stage: "审批流程",
    approvalStatus: "审核中",
    archiveStatus: "未归档",
    updatedAt: "2026-03-20",
    createdAt: "2026-02-18",
    expectedStorageAt: "2026-05-10",
    stepIndex: 2,
    collectionCount: 6,
    totalBudget: "180 万元",
    expertLeader: "吕一鸣",
    storageManager: "吴佳齐",
    sponsor: "浙江省文化和旅游厅",
    sourceType: "专项征集",
    approvalNode: "主管部门审批",
    artworks: [
      { key: 1, name: "潮起之江", category: "油画", author: "徐惠", size: "220cm x 360cm", year: "2024", form: "框装", source: "项目征集", quantity: 1, image: "有" },
      { key: 2, name: "铁军东进", category: "中国画", author: "陆亦埕", size: "180cm x 420cm", year: "2025", form: "立轴", source: "项目征集", quantity: 1, image: "有" },
      { key: 3, name: "大运河新章", category: "版画", author: "蔡可成", size: "120cm x 180cm", year: "2025", form: "装框", source: "项目征集", quantity: 4, image: "有" }
    ],
    attachments: [
      { key: 1, type: "立项申请", name: "重大历史题材立项申请表.pdf", ext: "pdf", size: "2.1 MB", status: "已上传" },
      { key: 2, type: "专家意见表", name: "专家评估意见汇总.pdf", ext: "pdf", size: "4.3 MB", status: "已上传" },
      { key: 3, type: "申报文本", name: "征集项目申报文本.pdf", ext: "pdf", size: "6.2 MB", status: "审批中" }
    ],
    approvalLogs: [
      { key: 1, node: "组建征集档案", owner: "陈峰", status: "完成", opinion: "项目资料及拟征集作品清单已齐备。", time: "2026-02-18" },
      { key: 2, node: "上传专家意见表", owner: "吕一鸣", status: "完成", opinion: "专家组建议优先征集核心作品。", time: "2026-03-03" },
      { key: 3, node: "审批流程", owner: "省级主管部门", status: "处理中", opinion: "等待正式批复文件下发。", time: "2026-03-20" }
    ],
    timeline: [
      { color: "blue", title: "立项申请提交", desc: "完成立项申请并进入评估阶段。", time: "2026-02-18" },
      { color: "green", title: "专家评估完成", desc: "已形成正式征集评估意见。", time: "2026-03-03" },
      { color: "orange", title: "申报文本审批中", desc: "等待主管部门签批。", time: "2026-03-20" }
    ]
  },
  {
    code: "ZJMSGJ2026003",
    name: "青年艺术家捐赠项目",
    manager: "张敏",
    department: "公共项目部",
    method: "有偿捐赠",
    projectIntro: "针对青年艺术家年度创作成果进行专题征集，补充馆藏当代板块。",
    donorIntro: "由青年艺术家工作室联合捐赠，并提供作品授权说明与展览记录。",
    plan: "已完成专家评估和协议文本拟定，待签署征集协议并进入归档。",
    currentTask: "等待上传签章后的征集协议书",
    stage: "上传捐赠证书",
    approvalStatus: "已通过",
    archiveStatus: "待归档",
    updatedAt: "2026-03-18",
    createdAt: "2026-01-22",
    expectedStorageAt: "2026-04-18",
    stepIndex: 3,
    collectionCount: 9,
    totalBudget: "32 万元",
    expertLeader: "金惠民",
    storageManager: "姚可人",
    sponsor: "浙江美术馆青年扶持计划",
    sourceType: "联合征集",
    approvalNode: "待签协议",
    artworks: [
      { key: 1, name: "城市生长", category: "装置", author: "沈一帆", size: "可变尺寸", year: "2025", form: "装置", source: "工作室捐赠", quantity: 2, image: "有" },
      { key: 2, name: "夜航", category: "摄影", author: "林初", size: "90cm x 120cm", year: "2025", form: "装框", source: "工作室捐赠", quantity: 7, image: "有" }
    ],
    attachments: [
      { key: 1, type: "专家意见表", name: "青年项目专家意见表.pdf", ext: "pdf", size: "1.6 MB", status: "已上传" },
      { key: 2, type: "征集协议书", name: "作品征集协议书.docx", ext: "docx", size: "0.6 MB", status: "待上传" },
      { key: 3, type: "论证费发放表", name: "论证费签收表.xlsx", ext: "xlsx", size: "0.2 MB", status: "待上传" }
    ],
    approvalLogs: [
      { key: 1, node: "组建征集档案", owner: "张敏", status: "完成", opinion: "项目材料齐备。", time: "2026-01-22" },
      { key: 2, node: "上传专家意见表", owner: "金惠民", status: "完成", opinion: "作品具有较强代表性。", time: "2026-02-08" },
      { key: 3, node: "审批流程", owner: "馆领导", status: "完成", opinion: "同意进入协议签署。", time: "2026-03-11" },
      { key: 4, node: "上传捐赠证书", owner: "张敏", status: "待处理", opinion: "待上传签章协议及证书扫描件。", time: "2026-03-18" }
    ],
    timeline: [
      { color: "blue", title: "项目建档", desc: "完成基础档案与作品清单录入。", time: "2026-01-22" },
      { color: "green", title: "专家评估通过", desc: "专家组建议优先推进协议签署。", time: "2026-02-08" },
      { color: "green", title: "审批通过", desc: "项目进入协议与证书上传阶段。", time: "2026-03-11" },
      { color: "orange", title: "待上传协议与证书", desc: "待补齐签章扫描件。", time: "2026-03-18" }
    ]
  },
  {
    code: "ZJMSGJ2025008",
    name: "浙派人物画整理项目",
    manager: "赵辰",
    department: "典藏部",
    method: "其他",
    projectIntro: "围绕浙派人物画专题文献与作品进行整理征集，同步补充研究档案。",
    donorIntro: "由民间收藏机构联合提供相关作品与文献材料。",
    plan: "已完成纸质归档和电子档整理，待库房确认入库。",
    currentTask: "等待通知库房管理员并完成最终入库",
    stage: "通知库房管理员",
    approvalStatus: "已归档",
    archiveStatus: "已归档",
    updatedAt: "2026-03-16",
    createdAt: "2025-12-11",
    expectedStorageAt: "2026-03-28",
    stepIndex: 5,
    collectionCount: 12,
    totalBudget: "18 万元",
    expertLeader: "顾明",
    storageManager: "吴佳齐",
    sponsor: "专题文献整理计划",
    sourceType: "联合整理",
    approvalNode: "项目完成",
    artworks: [
      { key: 1, name: "人物写生册", category: "中国画", author: "刘国松", size: "32cm x 24cm", year: "1982", form: "册页", source: "专题整理", quantity: 4, image: "有" },
      { key: 2, name: "浙派人物画研究文稿", category: "文献", author: "馆藏整理组", size: "A4", year: "2025", form: "文稿", source: "专题整理", quantity: 8, image: "无" }
    ],
    attachments: [
      { key: 1, type: "申报文本", name: "浙派人物画整理申报文本.pdf", ext: "pdf", size: "3.5 MB", status: "已上传" },
      { key: 2, type: "征集协议书", name: "专题征集协议书.pdf", ext: "pdf", size: "1.0 MB", status: "已上传" },
      { key: 3, type: "归档材料", name: "归档交接清单.pdf", ext: "pdf", size: "0.9 MB", status: "已归档" }
    ],
    approvalLogs: [
      { key: 1, node: "组建征集档案", owner: "赵辰", status: "完成", opinion: "项目资料已整理入册。", time: "2025-12-11" },
      { key: 2, node: "审批流程", owner: "馆领导", status: "完成", opinion: "同意实施项目并归档。", time: "2026-01-16" },
      { key: 3, node: "上传捐赠证书", owner: "赵辰", status: "完成", opinion: "签章件与证书已上传。", time: "2026-02-25" },
      { key: 4, node: "通知库房管理员", owner: "吴佳齐", status: "完成", opinion: "库房已完成入库接收。", time: "2026-03-16" }
    ],
    timeline: [
      { color: "blue", title: "项目启动", desc: "完成项目建档并制定专题征集计划。", time: "2025-12-11" },
      { color: "green", title: "审批通过", desc: "项目正式进入实施阶段。", time: "2026-01-16" },
      { color: "green", title: "归档完成", desc: "纸质档案与电子档案均已移交。", time: "2026-03-10" },
      { color: "green", title: "库房已接收", desc: "相关作品与文献已完成入库。", time: "2026-03-16" }
    ]
  }
];

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function canUseStorage() {
  return typeof window !== "undefined" && window.localStorage;
}

function readStoredProjects() {
  if (!canUseStorage()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function writeStoredProjects(projects) {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

function readDeletedCodes() {
  if (!canUseStorage()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(DELETED_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function writeDeletedCodes(codes) {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.setItem(DELETED_STORAGE_KEY, JSON.stringify(codes));
}

export function getAcquisitionProjects() {
  const merged = new Map();
  const deletedCodes = new Set(readDeletedCodes());

  baseAcquisitionProjects.forEach((item) => {
    if (!deletedCodes.has(item.code)) {
      merged.set(item.code, clone(item));
    }
  });

  readStoredProjects().forEach((item) => {
    if (!deletedCodes.has(item.code)) {
      merged.set(item.code, clone(item));
    }
  });

  return Array.from(merged.values()).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

export function getAcquisitionProjectByCode(code) {
  return getAcquisitionProjects().find((item) => item.code === code) || null;
}

export function saveAcquisitionProject(project) {
  const stored = readStoredProjects();
  const deletedCodes = readDeletedCodes().filter((item) => item !== project.code);
  const next = stored.filter((item) => item.code !== project.code);
  next.unshift(clone(project));
  writeStoredProjects(next);
  writeDeletedCodes(deletedCodes);
  return clone(project);
}

export function deleteAcquisitionProjects(codes) {
  const targetCodes = Array.isArray(codes) ? codes : [codes];
  const uniqueCodes = Array.from(new Set(targetCodes.filter(Boolean)));

  if (!uniqueCodes.length) {
    return getAcquisitionProjects();
  }

  const deletedCodeSet = new Set(readDeletedCodes());
  uniqueCodes.forEach((item) => deletedCodeSet.add(item));

  const stored = readStoredProjects().filter((item) => !deletedCodeSet.has(item.code));
  writeStoredProjects(stored);
  writeDeletedCodes(Array.from(deletedCodeSet));
  return getAcquisitionProjects();
}

function createTimeline(method, stage, approvalStatus, updatedAt) {
  const branchTitle = isFreeAcquisitionMethod(method) ? "专家意见与无偿审批表已进入流转" : "立项、评估与申报文本同步推进";
  return [
    { color: "blue", title: "组建征集档案", desc: "已完成项目基础信息、作品清单和附件建档。", time: updatedAt },
    { color: "cyan", title: "上传专家意见表", desc: branchTitle, time: updatedAt },
    { color: approvalStatus === "待审核" ? "orange" : "green", title: stage, desc: `当前办理节点：${stage}`, time: updatedAt }
  ];
}

function createApprovalLogs(method, stage, approvalStatus, manager, updatedAt) {
  return [
    { key: 1, node: "组建征集档案", owner: manager, status: "完成", opinion: "项目建档完成。", time: updatedAt },
    { key: 2, node: "上传专家意见表", owner: "专家组", status: "完成", opinion: isFreeAcquisitionMethod(method) ? "已形成捐赠评估意见。" : "已形成项目评估意见。", time: updatedAt },
    { key: 3, node: stage, owner: "审核节点", status: approvalStatus === "已退回" ? "退回" : "处理中", opinion: `当前处于${stage}。`, time: updatedAt }
  ];
}

export function createAcquisitionProjectDraft(payload) {
  const method = payload.method || "无偿捐赠";
  const updatedAt = payload.updatedAt || new Date().toISOString().slice(0, 10);
  const branchType = isFreeAcquisitionMethod(method) ? "free" : "paid";

  return {
    code: payload.code,
    name: payload.name,
    manager: payload.manager,
    department: payload.department || "征集业务部",
    method,
    projectIntro: payload.projectIntro,
    donorIntro: payload.donorIntro,
    plan: payload.plan,
    currentTask: payload.currentTask || "等待提交审核",
    stage: payload.stage || "组建征集档案",
    approvalStatus: payload.approvalStatus || "草稿",
    archiveStatus: payload.archiveStatus || "未归档",
    updatedAt,
    createdAt: payload.createdAt || updatedAt,
    expectedStorageAt: payload.expectedStorageAt || updatedAt,
    stepIndex: payload.stepIndex || 0,
    collectionCount: payload.artworks.length,
    totalBudget: payload.totalBudget || (isZeroBudgetAcquisitionMethod(method) ? "0 元" : "待评估"),
    expertLeader: payload.expertLeader || "待指定",
    storageManager: payload.storageManager || "待分配",
    sponsor: payload.sponsor || "浙江美术馆",
    sourceType: branchType === "free" ? "捐赠征集" : "项目征集",
    approvalNode: payload.approvalNode || "待提交",
    artworks: clone(payload.artworks),
    attachments: clone(payload.attachments),
    approvalLogs: createApprovalLogs(method, payload.stage || "组建征集档案", payload.approvalStatus || "草稿", payload.manager, updatedAt),
    timeline: createTimeline(method, payload.stage || "组建征集档案", payload.approvalStatus || "草稿", updatedAt)
  };
}

export function advanceAcquisitionProject(project) {
  const next = clone(project);
  const nextUpdatedAt = new Date().toISOString().slice(0, 10);
  const stageOrder = acquisitionWorkflowSteps;
  const currentIndex = stageOrder.indexOf(next.stage);
  const nextIndex = currentIndex >= 0 && currentIndex < stageOrder.length - 1 ? currentIndex + 1 : currentIndex;

  next.stepIndex = nextIndex >= 0 ? nextIndex : next.stepIndex;
  next.stage = nextIndex >= 0 ? stageOrder[nextIndex] : next.stage;
  next.updatedAt = nextUpdatedAt;

  if (next.stage === "通知库房管理员") {
    next.currentTask = "等待库房管理员确认接收";
    next.approvalStatus = "已归档";
    next.archiveStatus = "已归档";
    next.approvalNode = "项目完成";
  } else if (next.stage === "上传捐赠证书" || next.stage === "上传论证费发放表") {
    next.currentTask = `当前办理：${next.stage}`;
    next.approvalStatus = "已通过";
    next.archiveStatus = "待归档";
    next.approvalNode = next.stage;
  } else {
    next.currentTask = `当前办理：${next.stage}`;
    next.approvalStatus = "审核中";
    next.archiveStatus = "整理中";
    next.approvalNode = next.stage;
  }

  next.timeline = createTimeline(next.method, next.stage, next.approvalStatus, nextUpdatedAt);
  next.approvalLogs = createApprovalLogs(next.method, next.stage, next.approvalStatus, next.manager, nextUpdatedAt);
  return next;
}

export function rejectAcquisitionProject(project) {
  const next = clone(project);
  next.updatedAt = new Date().toISOString().slice(0, 10);
  next.approvalStatus = "已退回";
  next.currentTask = "退回申请人补充材料";
  next.approvalNode = "补充材料";
  next.timeline = createTimeline(next.method, next.stage, next.approvalStatus, next.updatedAt);
  next.approvalLogs = createApprovalLogs(next.method, next.stage, next.approvalStatus, next.manager, next.updatedAt);
  return next;
}
