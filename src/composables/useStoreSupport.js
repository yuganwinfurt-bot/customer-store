import { ref } from "vue";
import { getToken } from "@/utils/auth";
export const supportDialogOpen = ref(false);
export function openStoreSupport(router, route) {
  if (!getToken()) {
    const target = new URL(route.fullPath, window.location.origin);
    target.searchParams.set("support", "open");
    return router.push({
      path: "/login",
      query: { next: target.pathname + target.search + target.hash },
    });
  }
  supportDialogOpen.value = true;
}
export function closeStoreSupport() {
  supportDialogOpen.value = false;
}
window.addEventListener("commerce-auth-changed", () => {
  if (!getToken()) supportDialogOpen.value = false;
});
