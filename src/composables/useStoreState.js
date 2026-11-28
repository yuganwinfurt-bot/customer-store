import { ref, computed } from "vue";
import { getCart, getCustomerMessages } from "@/api/customer";
import { getStorefrontProducts } from "@/api/ecommerce";
import { getToken, authSnapshot, isCurrentAuth } from "@/utils/auth";
import { storeUnread } from "./storeInboxState";
export { storeUnread } from "./storeInboxState";
export const storeCartCount = ref(0),
  storeCategories = ref([]);
let pending,
  metaPending,
  timer,
  readPath = () => "";
export function publishStoreInbox(data) {
  storeUnread.value = Number(data?.unread_count || 0);
}
export async function refreshStoreState(force = false) {
  if (!getToken()) {
    storeUnread.value = 0;
    storeCartCount.value = 0;
    return;
  }
  if (["/login", "/register"].includes(readPath())) return;
  if (pending) return pending;
  const snapshot = authSnapshot();
  pending = (async () => {
    const jobs = [getCart()];
    if (force || readPath() !== "/messages") jobs.push(getCustomerMessages());
    const result = await Promise.allSettled(jobs);
    if (!isCurrentAuth(snapshot)) return;
    if (result[0].status === "fulfilled")
      storeCartCount.value = result[0].value.data.list.reduce(
        (n, i) => n + Number(i.quantity || 0),
        0,
      );
    if (result[1]?.status === "fulfilled")
      publishStoreInbox(result[1].value.data);
  })().finally(() => (pending = null));
  return pending;
}
export async function loadStoreCategories() {
  if (storeCategories.value.length) return;
  if (!metaPending)
    metaPending = getStorefrontProducts({ page_size: 1 })
      .then((r) => {
        storeCategories.value = [...new Set(r.data.categories || [])];
      })
      .catch(() => {})
      .finally(() => (metaPending = null));
  return metaPending;
}
export function mountStoreState(path) {
  readPath = path;
  loadStoreCategories();
  refreshStoreState(true);
  clearInterval(timer);
  timer = setInterval(() => {
    if (!document.hidden) refreshStoreState();
  }, 8000);
  for (const event of [
    "customer-cart-updated",
    "customer-messages-updated",
    "customer-messages-read",
    "commerce-auth-changed",
    "focus",
  ])
    window.addEventListener(event, onChanged);
  return () => {
    clearInterval(timer);
    for (const event of [
      "customer-cart-updated",
      "customer-messages-updated",
      "customer-messages-read",
      "commerce-auth-changed",
      "focus",
    ])
      window.removeEventListener(event, onChanged);
  };
}
function onChanged() {
  refreshStoreState(true);
}
