export const imageCallGuideBranches = [
  {
    title: "馆外单位或个人调用",
    steps: [
      "选择调用藏品并保存清单",
      "打开高清图像信息调用申请",
      "填写调用信息并提交审批",
      "部门审批",
      "分管领导审批",
      "下载并签订调用协议",
      "上传协议",
      "通知图像管理员"
    ]
  },
  {
    title: "馆内部门调用",
    steps: [
      "选择调用藏品并保存清单",
      "打开高清图像信息调用申请",
      "填写调用信息并提交审批",
      "部门审批",
      "分管领导审批",
      "馆长审批",
      "通知图像管理员"
    ]
  }
];

export const imageCallTemplates = [
  {
    key: 1,
    name: "高清图像调用申请表",
    desc: "适用于馆内外单位提交高清图像调用申请。",
    format: "DOCX",
    updatedAt: "2026-03-10",
    badge: "常用"
  },
  {
    key: 2,
    name: "高清图像调用协议",
    desc: "适用于对外授权、出版、展览与研究用途的图像调用。",
    format: "PDF",
    updatedAt: "2026-03-12",
    badge: "协议"
  },
  {
    key: 3,
    name: "图像使用授权说明",
    desc: "列明使用范围、署名规范与二次传播限制。",
    format: "PDF",
    updatedAt: "2026-03-08",
    badge: "说明"
  }
];

export const imageCallRequests = [
  {
    key: 1,
    requestNo: "GQTXXDY-2026-001",
    unitName: "浙江美术馆",
    department: "典藏部",
    applicant: "测试人员1",
    reason: "用于馆藏精品数字图录编制与研究展示。",
    approvalStatus: "待审核",
    archiveStatus: "待归档",
    requestType: "馆内",
    requestedAt: "2026-03-19",
    expectedAt: "2026-03-28",
    manager: "张黛儿",
    items: [
      {
        key: 1,
        name: "钱塘江春色图",
        year: "2017",
        size: "68cm x 138cm",
        quantity: 2,
        registerNo: "CP-2024-001",
        form: "镜片",
        storageStatus: "在库",
        imageNeeded: "是"
      },
      {
        key: 2,
        name: "西湖长卷",
        year: "1978",
        size: "42cm x 860cm",
        quantity: 1,
        registerNo: "CP-2023-078",
        form: "长卷",
        storageStatus: "在库",
        imageNeeded: "是"
      }
    ]
  },
  {
    key: 2,
    requestNo: "GQTXXDY-2026-002",
    unitName: "刘海粟美术馆",
    department: "公共教育部",
    applicant: "陆亦瑾",
    reason: "用于专题展览图录出版与宣传物料制作。",
    approvalStatus: "审核中",
    archiveStatus: "流转中",
    requestType: "馆外",
    requestedAt: "2026-03-17",
    expectedAt: "2026-03-30",
    manager: "吴佳齐",
    items: [
      {
        key: 1,
        name: "江南园林册页",
        year: "1989",
        size: "34cm x 26cm x 12开",
        quantity: 4,
        registerNo: "CP-2024-014",
        form: "册页",
        storageStatus: "出库中",
        imageNeeded: "是"
      }
    ]
  },
  {
    key: 3,
    requestNo: "GQTXXDY-2026-003",
    unitName: "浙江文学馆",
    department: "展览策划部",
    applicant: "徐瑾",
    reason: "用于专题文学展公共传播与线上图文推送。",
    approvalStatus: "已通过",
    archiveStatus: "待归档",
    requestType: "馆外",
    requestedAt: "2026-03-11",
    expectedAt: "2026-03-24",
    manager: "姚可人",
    items: [
      {
        key: 1,
        name: "钱塘江春色图",
        year: "2017",
        size: "68cm x 138cm",
        quantity: 1,
        registerNo: "CP-2024-001",
        form: "镜片",
        storageStatus: "在库",
        imageNeeded: "是"
      }
    ]
  },
  {
    key: 4,
    requestNo: "GQTXXDY-2026-004",
    unitName: "安徽省美术馆",
    department: "展陈部",
    applicant: "张卓然",
    reason: "用于作品研究档案整理与学术讲座图像展示。",
    approvalStatus: "已归档",
    archiveStatus: "已归档",
    requestType: "馆外",
    requestedAt: "2026-02-26",
    expectedAt: "2026-03-08",
    manager: "吴佳齐",
    items: [
      {
        key: 1,
        name: "西湖长卷",
        year: "1978",
        size: "42cm x 860cm",
        quantity: 2,
        registerNo: "CP-2023-078",
        form: "长卷",
        storageStatus: "在库",
        imageNeeded: "是"
      }
    ]
  }
];

export const imageCallAttachmentTasks = [
  {
    key: 1,
    requestNo: "GQTXXDY-2026-001",
    name: "高清图像调用协议",
    owner: "测试人员1",
    status: "待上传",
    updatedAt: "2026-03-20"
  },
  {
    key: 2,
    requestNo: "GQTXXDY-2026-002",
    name: "部门审批意见表",
    owner: "陆亦瑾",
    status: "已上传",
    updatedAt: "2026-03-18"
  },
  {
    key: 3,
    requestNo: "GQTXXDY-2026-003",
    name: "对外使用授权说明",
    owner: "徐瑾",
    status: "待补充",
    updatedAt: "2026-03-15"
  }
];
