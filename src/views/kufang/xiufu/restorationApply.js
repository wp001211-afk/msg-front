export const RESTORATION_ATTACHMENT_BIZ_TYPE = "restoration_apply_attachment";

export function createDialogForm(direction) {
  return {
    id: null,
    recordNo: "",
    projectName: "",
    applicant: "",
    direction: direction || "出库",
    collectionDetailId: null,
    collectionName: "",
    collectionCode: "",
    category1: "",
    category2: "",
    category3: "",
    material: "",
    size: "",
    form: "",
    author: "",
    previewImage: "",
    reason: "",
    plan: "",
    remarks: "",
    manager: "",
    approvalStatus: "新增",
    currentNode: "",
    processInstanceId: "",
    currentApprover: "",
    currentTaskName: "",
    approvalRemark: "",
    sourceApplyId: null,
    sourceApplyNo: "",
    linkedInboundId: null,
    inboundLinked: false
  };
}

export function mapRestorationToDialogForm(record) {
  const form = createDialogForm(record && record.direction ? record.direction : "出库");
  return {
    ...form,
    id: record.id || null,
    recordNo: record.recordNo || record.number || "",
    projectName: record.projectName || "",
    applicant: record.applicant || "",
    direction: record.direction || form.direction,
    collectionDetailId: record.collectionDetailId || null,
    collectionName: record.collectionName || record.name || "",
    collectionCode: record.collectionCode || record.code || "",
    category1: record.category1 || "",
    category2: record.category2 || "",
    category3: record.category3 || "",
    material: record.material || "",
    size: record.size || "",
    form: record.form || "",
    author: record.author || "",
    previewImage: record.previewImage || "",
    reason: record.reason || "",
    plan: record.plan || "",
    remarks: record.remarks || record.remark || "",
    manager: record.manager || "",
    approvalStatus: record.approvalStatus || record.status || "新增",
    currentNode: record.currentNode || "",
    processInstanceId: record.processInstanceId || "",
    currentApprover: record.currentApprover || "",
    currentTaskName: record.currentTaskName || "",
    approvalRemark: record.approvalRemark || "",
    sourceApplyId: record.sourceApplyId || null,
    sourceApplyNo: record.sourceApplyNo || "",
    linkedInboundId: record.linkedInboundId || null,
    inboundLinked: Boolean(record.inboundLinked || record.linkedInboundId)
  };
}

export function buildRestorationPayload(form) {
  return {
    id: form.id || undefined,
    recordNo: form.recordNo || undefined,
    projectName: form.projectName,
    applicant: form.applicant,
    direction: form.direction,
    collectionDetailId: form.collectionDetailId || undefined,
    collectionName: form.collectionName || undefined,
    collectionCode: form.collectionCode || undefined,
    category1: form.category1 || undefined,
    category2: form.category2 || undefined,
    category3: form.category3 || undefined,
    material: form.material || undefined,
    size: form.size || undefined,
    form: form.form || undefined,
    author: form.author || undefined,
    previewImage: form.previewImage || undefined,
    reason: form.reason,
    plan: form.plan,
    remarks: form.remarks,
    manager: form.manager || undefined,
    approvalStatus: form.approvalStatus || "新增",
    currentNode: form.currentNode || undefined,
    processInstanceId: form.processInstanceId || undefined,
    currentApprover: form.currentApprover || undefined,
    currentTaskName: form.currentTaskName || undefined,
    approvalRemark: form.approvalRemark || undefined,
    sourceApplyId: form.sourceApplyId || undefined,
    sourceApplyNo: form.sourceApplyNo || undefined,
    linkedInboundId: form.linkedInboundId || undefined
  };
}

export function normalizeRestorationRows(rows) {
  return (rows || []).map((item) => ({
    ...item,
    id: item.id,
    key: item.id || item.recordNo,
    number: item.recordNo || "",
    projectName: item.projectName || "",
    applicant: item.applicant || "",
    direction: item.direction || "",
    collectionDetailId: item.collectionDetailId || null,
    name: item.collectionName || item.name || "",
    code: item.collectionCode || item.code || "",
    category1: item.category1 || "",
    category2: item.category2 || "",
    category3: item.category3 || "",
    material: item.material || "",
    size: item.size || "",
    form: item.form || "",
    author: item.author || "",
    previewImage: item.previewImage || "",
    reason: item.reason || "",
    plan: item.plan || "",
    remark: item.remarks || item.remark || "",
    manager: item.manager || "",
    currentNode: item.currentNode || "",
    processInstanceId: item.processInstanceId || "",
    currentApprover: item.currentApprover || "",
    currentTaskName: item.currentTaskName || "",
    approvalRemark: item.approvalRemark || "",
    status: item.approvalStatus || item.status || "新增",
    sourceApplyId: item.sourceApplyId || null,
    sourceApplyNo: item.sourceApplyNo || "",
    linkedInboundId: item.linkedInboundId || null,
    inboundLinked: Boolean(item.inboundLinked || item.linkedInboundId),
    imageList: normalizeRestorationImageRows(item.imageList || [])
  }));
}

export function normalizeCollectionRows(rows) {
  return (rows || []).map((item) => ({
    ...item,
    id: item.id,
    name: item.name || "",
    category1: item.categoryLevel1 || item.category1 || "",
    category2: item.categoryLevel2 || item.category2 || "",
    category3: item.categoryLevel3 || item.category3 || "",
    material: item.material || "",
    size: item.size || "",
    quantity: item.actualCount || item.quantity || 1,
    code: item.registerNo || item.displayCode || item.code || "",
    author: item.author || "",
    form: item.form || "",
    previewImage: item.previewImage || ""
  }));
}

export function normalizeRestorationImageRows(rows) {
  return (rows || []).map((item) => ({
    id: item.id || null,
    restorationApplyId: item.restorationApplyId || null,
    position: item.position || "",
    code: item.imageCode || item.code || "",
    fileId: item.fileId || null,
    fileName: item.fileName || "",
    ext: item.fileSuffix
      ? String(item.fileSuffix).startsWith(".")
        ? item.fileSuffix
        : "." + item.fileSuffix
      : "",
    fileUrl: item.fileUrl || ""
  }));
}

export function formatFileSize(size) {
  const value = Number(size || 0);
  if (!value) {
    return "";
  }
  if (value < 1024) {
    return value + "B";
  }
  if (value < 1024 * 1024) {
    return (value / 1024).toFixed(value >= 10 * 1024 ? 0 : 1) + "KB";
  }
  if (value < 1024 * 1024 * 1024) {
    return (value / 1024 / 1024).toFixed(value >= 10 * 1024 * 1024 ? 0 : 1) + "MB";
  }
  return (value / 1024 / 1024 / 1024).toFixed(1) + "GB";
}

export function normalizeFileRows(rows) {
  return (rows || []).map((item) => ({
    id: item.id,
    mimeType: item.mimeType || "",
    fileName: item.fileName || "",
    fileSuffix: item.fileSuffix
      ? String(item.fileSuffix).startsWith(".")
        ? item.fileSuffix
        : "." + item.fileSuffix
      : "",
    fileSize: formatFileSize(item.fileSize),
    remark: item.remark || "",
    name: item.fileName || "",
    ext: item.fileSuffix
      ? String(item.fileSuffix).startsWith(".")
        ? item.fileSuffix
        : "." + item.fileSuffix
      : "",
    size: formatFileSize(item.fileSize),
    note: item.remark || "",
    fileUrl: item.fileUrl || ""
  }));
}
