import store from "@/store";
import { collectionFilePreview } from "@/api/yewu/sumapi";

export function includesText(source, keyword) {
  return !keyword || String(source || "").toLowerCase().includes(String(keyword).toLowerCase());
}

export function includesAnyText(sources, keyword) {
  return !keyword || (sources || []).some((item) => includesText(item, keyword));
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

function normalizeSuffix(fileSuffix, fileName) {
  if (fileSuffix) {
    return String(fileSuffix).startsWith(".") ? fileSuffix : "." + fileSuffix;
  }
  if (fileName && String(fileName).includes(".")) {
    return "." + String(fileName).split(".").pop();
  }
  return "";
}

function normalizeDateTime(value) {
  if (!value) {
    return "";
  }
  return String(value).replace("T", " ").slice(0, 19);
}

export function normalizeCollectionFileRows(rows, options) {
  const opts = options || {};
  const pending = Boolean(opts.pending);
  const statusLabel = opts.statusLabel || (pending ? "待保存" : "已保存");
  const typeLabel = opts.typeLabel || "";
  return (rows || []).map((item) => ({
    id: item.id || null,
    sourceFileId: item.sourceFileId || item.id || null,
    fileName: item.fileName || item.name || "",
    fileSuffix: normalizeSuffix(item.fileSuffix || item.ext, item.fileName || item.name),
    fileSize: item.size || formatFileSize(item.fileSize),
    mimeType: item.mimeType || item.type || typeLabel || "",
    remark: item.remark || item.note || "",
    fileUrl: item.fileUrl || item.url || "",
    uploadedAt: normalizeDateTime(item.createTime || item.uploadedAt || item.updateTime),
    pending,
    statusLabel
  }));
}

export function mergeAttachmentRows(savedRows, pendingRows) {
  return [...(pendingRows || []), ...(savedRows || [])];
}

export function getCurrentUserFileQuery() {
  const userId = store.getters.id;
  const userName = store.getters.name;
  const query = {};
  if (userId !== undefined && userId !== null && userId !== "") {
    query.createPeopleId = String(userId);
  }
  if (userName) {
    query.createPeopleName = userName;
  }
  return query;
}

export function isImageRow(row) {
  const suffix = String(row && row.fileSuffix ? row.fileSuffix : "")
    .replace(".", "")
    .toLowerCase();
  return ["jpg", "jpeg", "png", "gif", "bmp", "webp", "svg", "tif", "tiff"].includes(suffix);
}

export async function previewCollectionFile(vm, row) {
  if (!row || !row.id) {
    vm.$message.warning("附件不存在");
    return;
  }

  if (isImageRow(row) && row.fileUrl) {
    window.open(row.fileUrl, "_blank");
    return;
  }

  try {
    const blob = await collectionFilePreview(row.id);
    const previewUrl = window.URL.createObjectURL(blob);
    window.open(previewUrl, "_blank");
    window.setTimeout(() => window.URL.revokeObjectURL(previewUrl), 1000 * 60);
  } catch (error) {
    vm.$message.error("附件预览失败");
  }
}
