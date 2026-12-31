// 仅用于公开预览的标签页状态，不是身份认证或访问控制。
const SESSION_KEY = "hx-lab-session";

export function readPreview() {
  try {
    const ids = JSON.parse(sessionStorage.getItem(SESSION_KEY));
    return Array.isArray(ids) ? new Set(ids.filter(id => typeof id === "string")) : null;
  } catch {
    return null;
  }
}

export function storePreview(ids) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify([...ids]));
    return true;
  } catch {
    return false;
  }
}

export function exitPreview() {
  sessionStorage.removeItem(SESSION_KEY);
  location.replace("/dev/access.html");
}
