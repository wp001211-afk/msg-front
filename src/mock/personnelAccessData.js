const PERSON_ACCESS_STATUS_OPTIONS = ["新增", "审批中", "已完成", "已退回"];
const PERSON_ACCESS_APPROVAL_STATUS_OPTIONS = ["未审核", "审批中", "已通过", "已退回"];

let personAccessApplications = [
  {
    key: "pa-1",
    recordNo: "ZJMSGRY20260323001",
    personName: "王琳",
    reason: "馆内调研与设备巡检",
    entryTime: "2026-03-23",
    leaveTime: "2026-03-23",
    status: "新增",
    approvalStatus: "未审核",
    approvalRemark: "",
    departmentOpinion: "",
    leaderApproval: "",
    directorApproval: "",
    attachmentStatus: "待补附件",
    attachments: []
  },
  {
    key: "pa-2",
    recordNo: "ZJMSGRY20250109001",
    personName: "陈晨",
    reason: "展陈布置与交接复核",
    entryTime: "2025-01-07",
    leaveTime: "2025-01-22",
    status: "已完成",
    approvalStatus: "已通过",
    approvalRemark: "同意按计划办理人员进出库手续。",
    departmentOpinion: "典藏部已核对来访计划，同意办理。",
    leaderApproval: "同意，按既定时间执行。",
    directorApproval: "同意。",
    attachmentStatus: "待补附件",
    attachments: []
  },
  {
    key: "pa-3",
    recordNo: "ZJMSGRY20241218001",
    personName: "李哲",
    reason: "展品入库陪同与安防交接",
    entryTime: "2024-12-18",
    leaveTime: "2024-12-18",
    status: "已完成",
    approvalStatus: "已通过",
    approvalRemark: "审批通过，允许按交接流程进出库。",
    departmentOpinion: "典藏部确认本次入库陪同安排无误。",
    leaderApproval: "同意办理，做好登记。",
    directorApproval: "同意执行。",
    attachmentStatus: "已补齐",
    attachments: [
      {
        uid: "pa-3-1",
        name: "人员进出库审批表.pdf",
        type: "审批表",
        size: "248 KB",
        uploadedAt: "2024-12-18 15:20"
      }
    ]
  }
];

function cloneRecord(record) {
  return { ...record };
}

function ensureApprovalFields(record) {
  return {
    ...record,
    status: record.status || "新增",
    approvalStatus: record.approvalStatus || "未审核",
    approvalRemark: record.approvalRemark || "",
    departmentOpinion: record.departmentOpinion || "",
    leaderApproval: record.leaderApproval || "",
    directorApproval: record.directorApproval || "",
    attachmentStatus: record.attachmentStatus || "待补附件",
    attachments: (record.attachments || []).map((item) => ({ ...item }))
  };
}

function buildRecordNo() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const prefix = `ZJMSGRY${year}${month}${day}`;
  const sameDayRecords = personAccessApplications.filter((item) => item.recordNo.startsWith(prefix));
  const serial = String(sameDayRecords.length + 1).padStart(3, "0");
  return `${prefix}${serial}`;
}

export const personAccessStatusOptions = PERSON_ACCESS_STATUS_OPTIONS;
export const personAccessApprovalStatusOptions = PERSON_ACCESS_APPROVAL_STATUS_OPTIONS;

export function createPersonAccessForm() {
  return {
    recordNo: buildRecordNo(),
    personName: "",
    entryTime: "",
    leaveTime: "",
    reason: "",
    status: "新增",
    approvalStatus: "未审核",
    approvalRemark: "",
    departmentOpinion: "",
    leaderApproval: "",
    directorApproval: "",
    attachmentStatus: "待补附件",
    attachments: []
  };
}

export function getApprovedPersonAccessApplications() {
  return getPersonAccessApplications().filter((item) => item.approvalStatus === "已通过");
}

export function getPersonAccessApplications() {
  return personAccessApplications.map((item) => cloneRecord(ensureApprovalFields(item)));
}

export function getPersonAccessApplication(recordNo) {
  const record = personAccessApplications.find((item) => item.recordNo === recordNo);
  return record ? cloneRecord(ensureApprovalFields(record)) : null;
}

export function savePersonAccessApplication(payload) {
  const existingRecord = personAccessApplications.find((item) => item.recordNo === payload.recordNo);
  const nextRecord = {
    key: payload.key || (existingRecord && existingRecord.key) || `pa-${Date.now()}`,
    recordNo: payload.recordNo || buildRecordNo(),
    personName: payload.personName || "",
    reason: payload.reason || "",
    entryTime: payload.entryTime || "",
    leaveTime: payload.leaveTime || "",
    status: payload.status || (existingRecord && existingRecord.status) || "新增",
    approvalStatus: payload.approvalStatus || (existingRecord && existingRecord.approvalStatus) || "未审核",
    approvalRemark: payload.approvalRemark || (existingRecord && existingRecord.approvalRemark) || "",
    departmentOpinion: payload.departmentOpinion || (existingRecord && existingRecord.departmentOpinion) || "",
    leaderApproval: payload.leaderApproval || (existingRecord && existingRecord.leaderApproval) || "",
    directorApproval: payload.directorApproval || (existingRecord && existingRecord.directorApproval) || "",
    attachmentStatus: payload.attachmentStatus || (existingRecord && existingRecord.attachmentStatus) || "待补附件",
    attachments: (payload.attachments || (existingRecord && existingRecord.attachments) || []).map((item) => ({ ...item }))
  };

  const existingIndex = personAccessApplications.findIndex((item) => item.recordNo === nextRecord.recordNo);
  if (existingIndex > -1) {
    personAccessApplications.splice(existingIndex, 1, nextRecord);
  } else {
    personAccessApplications = [nextRecord].concat(personAccessApplications);
  }

  return cloneRecord(nextRecord);
}

export function approvePersonAccessApplication(recordNo, payload = {}) {
  const existingIndex = personAccessApplications.findIndex((item) => item.recordNo === recordNo);
  if (existingIndex === -1) {
    return null;
  }

  const nextRecord = ensureApprovalFields(personAccessApplications[existingIndex]);
  nextRecord.approvalStatus = payload.approvalStatus || nextRecord.approvalStatus;
  nextRecord.approvalRemark = payload.approvalRemark || "";
  nextRecord.departmentOpinion = payload.departmentOpinion || nextRecord.departmentOpinion;
  nextRecord.leaderApproval = payload.leaderApproval || nextRecord.leaderApproval;
  nextRecord.directorApproval = payload.directorApproval || nextRecord.directorApproval;

  if (nextRecord.approvalStatus === "已通过") {
    nextRecord.status = "已完成";
    nextRecord.departmentOpinion = nextRecord.departmentOpinion || (nextRecord.approvalRemark || "典藏部审核通过。");
    nextRecord.leaderApproval = nextRecord.leaderApproval || "同意";
    nextRecord.directorApproval = nextRecord.directorApproval || "同意";
  } else if (nextRecord.approvalStatus === "审批中") {
    nextRecord.status = "审批中";
  } else if (nextRecord.approvalStatus === "已退回") {
    nextRecord.status = "已退回";
    nextRecord.departmentOpinion = nextRecord.departmentOpinion || (nextRecord.approvalRemark || "已退回修改。");
    nextRecord.leaderApproval = nextRecord.leaderApproval || "退回";
    nextRecord.directorApproval = nextRecord.directorApproval || "退回";
  } else {
    nextRecord.status = "新增";
  }

  personAccessApplications.splice(existingIndex, 1, nextRecord);
  return cloneRecord(nextRecord);
}

export function deletePersonAccessApplications(recordNos) {
  const removeSet = new Set(recordNos);
  personAccessApplications = personAccessApplications.filter((item) => !removeSet.has(item.recordNo));
}

export function savePersonAccessAttachments(recordNo, attachments) {
  const existingIndex = personAccessApplications.findIndex((item) => item.recordNo === recordNo);
  if (existingIndex === -1) {
    return null;
  }

  const nextRecord = ensureApprovalFields(personAccessApplications[existingIndex]);
  nextRecord.attachments = (attachments || []).map((item) => ({ ...item }));
  nextRecord.attachmentStatus = nextRecord.attachments.length ? "已补齐" : "待补附件";

  personAccessApplications.splice(existingIndex, 1, nextRecord);
  return cloneRecord(nextRecord);
}
