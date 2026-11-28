import { ref } from "vue";
const TOKEN = "commerce.buyer.token",
  USER = "commerce.buyer.user";
export const authScope = ref("buyer");
let version = 0,
  controller = new AbortController();
function invalidate() {
  version++;
  controller.abort();
  controller = new AbortController();
}
function changed(reason) {
  window.dispatchEvent(
    new CustomEvent("commerce-auth-changed", {
      detail: { scope: "buyer", reason },
    }),
  );
}
export function setAuthScope() {}
export function beginSessionAuthOverride() {}
export function getToken() {
  return sessionStorage.getItem(TOKEN);
}
export function getUserInfo() {
  try {
    const u = JSON.parse(sessionStorage.getItem(USER) || "null");
    return u?.role === "customer" ? u : null;
  } catch {
    return null;
  }
}
export function setToken(token) {
  if (token !== getToken()) invalidate();
  sessionStorage.setItem(TOKEN, token);
}
export function setUserInfo(user) {
  if (user?.role !== "customer") throw new Error("请使用买家账号登录");
  sessionStorage.setItem(USER, JSON.stringify(user));
  changed("identity");
}
export function removeToken() {
  sessionStorage.removeItem(TOKEN);
}
export function removeUserInfo() {
  sessionStorage.removeItem(USER);
}
export function authSnapshot() {
  return {
    scope: "buyer",
    version,
    token: getToken(),
    signal: controller.signal,
  };
}
export function isCurrentAuth(snapshot) {
  return (
    !!snapshot && snapshot.version === version && snapshot.token === getToken()
  );
}
export function logout(reason = "logout") {
  invalidate();
  removeToken();
  removeUserInfo();
  for (const key of Object.keys(sessionStorage)) {
    if (key.startsWith("mall-scroll:") || key.startsWith("customer-"))
      sessionStorage.removeItem(key);
  }
  changed(reason);
}
export function expireAuth(snapshot) {
  if (!snapshot?.token || !isCurrentAuth(snapshot)) return false;
  logout("expired");
  return true;
}
