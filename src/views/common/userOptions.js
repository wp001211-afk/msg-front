import { collectionUserList } from "@/api/yewu/sumapi";

export function resolveUserDisplayName(user) {
  if (!user) {
    return "";
  }
  return user.nickName || user.userName || "";
}

export function buildUserOptions(rows) {
  const seen = {};
  return (rows || []).reduce((result, item) => {
    const value = resolveUserDisplayName(item);
    if (!value || seen[value]) {
      return result;
    }
    seen[value] = true;
    result.push({
      label: value,
      value,
      userId: item.userId,
      userName: item.userName || "",
      nickName: item.nickName || "",
      deptName: (item.dept && item.dept.deptName) || item.deptName || "",
      phonenumber: item.phonenumber || ""
    });
    return result;
  }, []);
}

export async function fetchAllUserOptions(query) {
  const response = await collectionUserList({
    pageNum: 1,
    pageSize: 9999,
    ...(query || {})
  });
  return buildUserOptions((response && response.rows) || []);
}

export function mergeCurrentUserOptions(options, values) {
  const merged = Array.isArray(options) ? options.slice() : [];
  const seen = {};
  merged.forEach((item) => {
    if (item && item.value) {
      seen[item.value] = true;
    }
  });
  (Array.isArray(values) ? values : [values]).forEach((value) => {
    if (!value || seen[value]) {
      return;
    }
    seen[value] = true;
    merged.push({
      label: value,
      value
    });
  });
  return merged;
}
