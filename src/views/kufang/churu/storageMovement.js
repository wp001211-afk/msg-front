export const TRANSFER_BIZ_TYPE_OUTBOUND = "storage_movement_transfer_outbound";
export const CONDITION_BIZ_TYPE_OUTBOUND = "storage_movement_condition_outbound";
export const TRANSFER_BIZ_TYPE_INBOUND = "storage_movement_transfer_inbound";
export const CONDITION_BIZ_TYPE_INBOUND = "storage_movement_condition_inbound";

export function createOutboundDialogForm() {
  return {
    id: null,
    number: "",
    type: "",
    transferOrg: "",
    transferPerson: "",
    receiveDept: "",
    receiveOrg: "",
    receivePerson: "",
    outDate: "",
    inDate: "",
    reason: "",
    remark: "",
    status: "新增",
    relatedCallId: null,
    relatedCallNo: "",
    selectedInventoryId: null,
    selectedInventoryName: ""
  };
}

export function createInboundDialogForm() {
  return {
    id: null,
    number: "",
    type: "",
    transferOrg: "",
    transferPerson: "",
    receiveDept: "",
    receiveOrg: "",
    receivePerson: "",
    manager: "",
    inDate: "",
    reason: "",
    remark: "",
    status: "新增",
    relatedCallId: null,
    relatedCallNo: "",
    selectedInventoryId: null,
    selectedInventoryName: ""
  };
}

export function formatDialogDate(value) {
  if (!value) {
    return "";
  }
  return String(value).slice(0, 10);
}

export function normalizeImageUrl(source) {
  if (!source) {
    return "";
  }
  if (/^(data:|blob:|https?:\/\/)/i.test(source)) {
    return source;
  }
  const baseApi = process.env.VUE_APP_BASE_API || "";
  if (!baseApi) {
    return source;
  }
  if (source.indexOf(baseApi) === 0) {
    return source;
  }
  if (source.charAt(0) === "/") {
    return baseApi + source;
  }
  return baseApi + "/" + source;
}

export function normalizeCallListRows(rows) {
  return (rows || []).map((item) => {
    const requestType = item.requestType || "inside";
    return {
      ...item,
      id: item.id || item.key || item.recordNo,
      recordNo: item.recordNo || item.number || "",
      number: item.recordNo || item.number || "",
      requestType,
      inOut: requestType === "outside" ? "馆外" : "馆内",
      org: item.callingUnit || item.org || "",
      person: item.caller || item.person || "",
      dept: item.department || item.dept || "",
      operator: item.handler || item.operator || "",
      reason: item.reason || "",
      date: item.callTime || item.date || "",
      inDate: item.expectedInTime || item.inDate || "",
      inventoryName: item.selectedInventoryName || item.inventoryName || "",
      approvalStatus: item.approvalStatus || "draft",
      selectedInventoryId: item.selectedInventoryId || ""
    };
  });
}

export function normalizeInventoryDetailRows(source) {
  let rows = [];
  if (Array.isArray(source)) {
    rows = source;
  } else if (source && Array.isArray(source.itemList)) {
    rows = source.itemList;
  }

  return rows.map((item) => {
    const detail = item.collectionDetail || item.item || item;
    return {
      ...detail,
      key: detail.key || detail.id || item.collectionDetailId || item.id,
      id: detail.id || item.collectionDetailId || item.id,
      collectionDetailId: item.collectionDetailId || detail.id || item.id,
      name: detail.name || detail.collectionName || "",
      category1: detail.category1 || detail.categoryLevel1 || "",
      category2: detail.category2 || detail.categoryLevel2 || "",
      category3: detail.category3 || detail.categoryLevel3 || "",
      year: detail.creationYear || detail.year || "",
      material: detail.material || "",
      size: detail.size || "",
      quantity:
        detail.actualCount ||
        detail.quantity ||
        detail.count ||
        item.actualCount ||
        item.quantity ||
        item.count ||
        1,
      code:
        detail.registerNo ||
        detail.collectionCode ||
        detail.displayCode ||
        detail.display_code ||
        detail.code ||
        "",
      author: detail.author || "",
      form: detail.form || "",
      storageStatus: detail.storageStatus || "",
      storageArea: detail.storageArea || detail.storageOrg || "",
      previewImage: detail.previewImage || "",
      thumbTone: detail.thumbTone || "plain"
    };
  });
}

export function mapCallInventoryToOutboundDetail(row) {
  return {
    collectionDetailId: row.collectionDetailId || row.id || null,
    name: row.name || "",
    year: row.year || "",
    size: row.size || "",
    quantity: row.quantity || 1,
    code: row.code || "",
    form: row.form || "",
    hasImg: Boolean(row.previewImage),
    previewImage: row.previewImage || "",
    statusNote: row.storageStatus || "",
    storageArea: row.storageArea || ""
  };
}

export function mapCallInventoryToInboundDetail(row) {
  return {
    collectionDetailId: row.collectionDetailId || row.id || null,
    name: row.name || "",
    year: row.year || "",
    size: row.size || "",
    quantity: row.quantity || 1,
    code: row.code || "",
    form: row.form || "",
    hasImg: Boolean(row.previewImage),
    previewImage: row.previewImage || "",
    statusNote: row.storageStatus || "",
    storageArea: row.storageArea || ""
  };
}

export function normalizeMovementDetailRows(source) {
  const rows = Array.isArray(source) ? source : [];
  return rows.map((item) => ({
    id: item.id || null,
    collectionDetailId: item.collectionDetailId || null,
    name: item.name || "",
    year: item.creationYear || item.year || "",
    size: item.size || "",
    quantity: item.actualCount || item.quantity || 1,
    code: item.registerNo || item.code || "",
    form: item.form || "",
    hasImg: Boolean(item.previewImage),
    previewImage: item.previewImage || "",
    statusNote: item.statusNote || "",
    storageArea: item.storageArea || "",
    thumbTone: item.thumbTone || "plain"
  }));
}

export function mapMovementToOutboundForm(record) {
  const form = createOutboundDialogForm();
  return {
    ...form,
    id: record.id || null,
    number: record.recordNo || record.number || "",
    type: record.movementType || record.type || "",
    transferOrg: record.transferOrg || "",
    transferPerson: record.transferPerson || "",
    receiveDept: record.receiveDept || "",
    receiveOrg: record.receiveOrg || "",
    receivePerson: record.receivePerson || "",
    outDate: formatDialogDate(record.actionTime || record.outDate),
    inDate: formatDialogDate(record.expectedInTime || record.inDate),
    reason: record.reason || "",
    remark: record.remarks || record.remark || "",
    status: record.approvalStatus || record.status || "新增",
    relatedCallId: record.relatedCallId || null,
    relatedCallNo: record.relatedCallNo || "",
    selectedInventoryId: record.selectedInventoryId || null,
    selectedInventoryName: record.selectedInventoryName || ""
  };
}

export function mapMovementToInboundForm(record) {
  const form = createInboundDialogForm();
  return {
    ...form,
    id: record.id || null,
    number: record.recordNo || record.number || "",
    type: record.movementType || record.type || "",
    transferOrg: record.transferOrg || "",
    transferPerson: record.transferPerson || "",
    receiveDept: record.receiveDept || "",
    receiveOrg: record.receiveOrg || "",
    receivePerson: record.receivePerson || "",
    manager: record.manager || "",
    inDate: formatDialogDate(record.actionTime || record.inDate),
    reason: record.reason || "",
    remark: record.remarks || record.remark || "",
    status: record.approvalStatus || record.status || "新增",
    relatedCallId: record.relatedCallId || null,
    relatedCallNo: record.relatedCallNo || "",
    selectedInventoryId: record.selectedInventoryId || null,
    selectedInventoryName: record.selectedInventoryName || ""
  };
}

export function normalizeMovementRows(rows) {
  return (rows || []).map((item) => ({
    ...item,
    id: item.id,
    number: item.recordNo || "",
    type: item.movementType || "",
    outDate: formatDialogDate(item.actionTime),
    inDate: formatDialogDate(item.expectedInTime || item.actionTime),
    remark: item.remarks || "",
    status: item.approvalStatus || "新增",
    details: normalizeMovementDetailRows(item.itemList)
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

export function normalizeFileRows(rows, typeLabel) {
  return (rows || []).map((item) => ({
    id: item.id,
    mimeType: item.mimeType || typeLabel || "",
    fileName: item.fileName || "",
    fileSuffix: item.fileSuffix
      ? String(item.fileSuffix).startsWith(".")
        ? item.fileSuffix
        : "." + item.fileSuffix
      : "",
    fileSize: formatFileSize(item.fileSize),
    remark: item.remark || "",
    type: item.mimeType || typeLabel || "",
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

function mapDetailForPayload(item, index) {
  return {
    id: item.id || undefined,
    collectionDetailId: item.collectionDetailId || undefined,
    name: item.name,
    creationYear: item.year,
    size: item.size,
    actualCount: item.quantity,
    registerNo: item.code,
    form: item.form,
    statusNote: item.statusNote,
    storageArea: item.storageArea,
    previewImage: item.previewImage || undefined,
    sortOrder: index + 1
  };
}

export function buildOutboundPayload(form, details) {
  return {
    id: form.id || undefined,
    recordNo: form.number || undefined,
    direction: "出库",
    movementType: form.type || "调用",
    transferOrg: form.transferOrg,
    transferPerson: form.transferPerson,
    receiveDept: form.receiveDept,
    receiveOrg: form.receiveOrg,
    receivePerson: form.receivePerson,
    actionTime: form.outDate || undefined,
    expectedInTime: form.inDate || undefined,
    reason: form.reason,
    remarks: form.remark,
    relatedCallId: form.relatedCallId || undefined,
    relatedCallNo: form.relatedCallNo || undefined,
    selectedInventoryId: form.selectedInventoryId || undefined,
    selectedInventoryName: form.selectedInventoryName || undefined,
    approvalStatus: form.status || "新增",
    itemList: (details || []).map(mapDetailForPayload)
  };
}

export function buildInboundPayload(form, details) {
  return {
    id: form.id || undefined,
    recordNo: form.number || undefined,
    direction: "入库",
    movementType: form.type || "调用",
    transferOrg: form.transferOrg,
    transferPerson: form.transferPerson,
    receiveDept: form.receiveDept,
    receiveOrg: form.receiveOrg,
    receivePerson: form.receivePerson,
    manager: form.manager,
    actionTime: form.inDate || undefined,
    reason: form.reason,
    remarks: form.remark,
    relatedCallId: form.relatedCallId || undefined,
    relatedCallNo: form.relatedCallNo || undefined,
    selectedInventoryId: form.selectedInventoryId || undefined,
    selectedInventoryName: form.selectedInventoryName || undefined,
    approvalStatus: form.status || "新增",
    itemList: (details || []).map(mapDetailForPayload)
  };
}
