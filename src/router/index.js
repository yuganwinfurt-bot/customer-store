import { getToken, setAuthScope } from "@/utils/auth";
import {
  isLoginPage,
  loginDestination,
  normalizedLoginRoute,
} from "@/utils/authNavigation";
import { createRouter, createWebHistory } from "vue-router";
import { nextTick } from "vue";
import { preferredVersion, canonicalPath } from "@/utils/storeNavigation";
const mallScrollSelectors = [
  ".main-content",
  ".mini-content",
  ".m-scroll",
  ".page-container",
  ".customer-message-list",
  ".customer-message-detail",
];
function routeScrollKey(fullPath) {
  return `mall-scroll:${fullPath}`;
}
let backNavigationPending = false;
let restorableBackPath = "";
let restorableBackPathTimer = null;
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    backNavigationPending = true;
  });
}
function clearRestorableBackPathAfterRestore(path) {
  if (typeof window === "undefined") return;
  if (restorableBackPathTimer) window.clearTimeout(restorableBackPathTimer);
  restorableBackPathTimer = window.setTimeout(() => {
    if (restorableBackPath === path) restorableBackPath = "";
    restorableBackPathTimer = null;
  }, 5000);
}
export function markBackNavigation() {
  backNavigationPending = true;
}
export function isBackNavigation() {
  return backNavigationPending || Boolean(restorableBackPath);
}
function saveMallScroll(fullPath) {
  if (typeof window === "undefined" || !fullPath) return;
  try {
    const positions = { __window: [window.scrollY, window.scrollX] };
    for (const selector of mallScrollSelectors) {
      document.querySelectorAll(selector).forEach((element, index) => {
        positions[`${selector}:${index}`] = [
          element.scrollTop,
          element.scrollLeft,
        ];
      });
    }
    sessionStorage.setItem(routeScrollKey(fullPath), JSON.stringify(positions));
  } catch {
    /* Storage can be unavailable in private browsing; navigation still works. */
  }
}
let stopWindowRestore = () => {};
function restoreWindowPosition(position, fullPath) {
  if (!Array.isArray(position) || !position.every(Number.isFinite)) return;
  stopWindowRestore();
  const [top, left] = position;
  let observer, timer, frame;
  const stop = () => {
    observer?.disconnect();
    clearTimeout(timer);
    if (frame) cancelAnimationFrame(frame);
    for (const event of ["wheel", "touchstart", "pointerdown", "keydown"])
      window.removeEventListener(event, stop);
  };
  stopWindowRestore = stop;
  const attempt = () => {
    if (router.currentRoute.value.fullPath !== fullPath) {
      stop();
      return true;
    }
    if (
      Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
      ) -
        window.innerHeight +
        1 <
      top
    )
      return false;
    window.scrollTo({ top, left, behavior: "instant" });
    stop();
    return true;
  };
  if (attempt()) return;
  observer = new MutationObserver(() => {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(attempt);
  });
  observer.observe(document.body, { childList: true, subtree: true });
  for (const event of ["wheel", "touchstart", "pointerdown", "keydown"])
    window.addEventListener(event, stop, { once: true, passive: true });
  timer = setTimeout(stop, 5000);
}
export async function restoreMallScroll(fullPath, { force = false } = {}) {
  if (typeof window === "undefined" || !fullPath) return false;
  if (!force && !backNavigationPending && restorableBackPath !== fullPath)
    return false;
  await nextTick();
  await new Promise((resolve) => requestAnimationFrame(resolve));
  try {
    const positions = JSON.parse(
      sessionStorage.getItem(routeScrollKey(fullPath)) || "{}",
    );
    let restored = false;
    for (const selector of mallScrollSelectors) {
      document.querySelectorAll(selector).forEach((element, index) => {
        const position = positions[`${selector}:${index}`];
        if (Array.isArray(position)) {
          [element.scrollTop, element.scrollLeft] = position;
          restored = true;
        }
      });
    }
    restoreWindowPosition(positions.__window, fullPath);
    return restored;
  } catch {
    return false;
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, saved) {
    if(saved)return saved;
    if(to.hash)return {el:to.hash,top:20,behavior:"smooth"};
    return {left:0,top:0};
  },
  routes: [
    {
      path: "/",
      redirect: () => (preferredVersion() === "mini" ? "/mini-store" : "/shop"),
    },
    {
      path: "/handoff",
      component: () => import("@/views/BuyerHandoff.vue"),
      meta: { title: "管理员授权登录", public: true },
    },
    {
      path: "/mini-store",
      component: () => import("@/views/MiniStore.vue"),
      meta: { public: true },
      children: [
        {
          path: "products/:id",
          component: () => import("@/views/mini/MiniProduct.vue"),
          meta: { title: "商品详情" },
        },
        {
          path: "cart",
          component: () => import("@/views/mini/MiniCart.vue"),
          meta: { title: "购物车" },
        },
        {
          path: "orders",
          component: () => import("@/views/mini/MiniOrders.vue"),
          meta: { title: "订单记录" },
        },
        {
          path: "favorites",
          component: () => import("@/views/mini/MiniFavorites.vue"),
          meta: { title: "商品收藏" },
        },
        {
          path: "messages",
          component: () => import("@/views/mini/MiniMessages.vue"),
          meta: { title: "消息中心" },
        },
        {
          path: "addresses",
          component: () => import("@/views/mini/MiniAddresses.vue"),
          meta: { title: "收货地址" },
        },
        {
          path: "profile",
          component: () => import("@/views/mini/MiniProfile.vue"),
          meta: { title: "个人资料" },
        },
        {
          path: "password",
          component: () => import("@/views/mini/MiniPassword.vue"),
          meta: { title: "账号安全" },
        },
        {
          path: "offers",
          component: () => import("@/views/mini/MiniServices.vue"),
          meta: { title: "优惠团购", mallMode: "offers" },
        },
        {
          path: "help",
          component: () => import("@/views/mini/MiniServices.vue"),
          meta: { title: "公告帮助", mallMode: "help", public: true },
        },
        {
          path: "feedback",
          component: () => import("@/views/mini/MiniServices.vue"),
          meta: { title: "意见反馈", mallMode: "feedback" },
        },
      ],
    },
    {
      path: "/",
      component: () => import("@/layouts/StoreLayout.vue"),
      children: [
    {
      path: "login",
      component: () => import("@/views/BuyerLogin.vue"),
      meta: { title: "买家登录", public: true },
    },
    {
      path: "register",
      component: () => import("@/views/BuyerLogin.vue"),
      meta: { title: "注册账号", public: true },
    },

        {path:'account',component:()=>import('@/views/CustomerAccount.vue'),meta:{title:'个人中心'}},
        {path:'categories',component:()=>import('@/views/StoreCatalog.vue'),meta:{title:'商品分类',public:true}},
        {
          path: "shop",
          component: () => import("@/views/StoreHome.vue"),
          meta: { title: "优选商城", public: true },
        },
        {
          path: "products/:id",
          component: () => import("@/views/ProductDetail.vue"),
          meta: { title: "商品详情" },
        },
        {
          path: "cart",
          component: () => import("@/views/CustomerCart.vue"),
          meta: { title: "购物车" },
        },
        {
          path: "favorites",
          component: () => import("@/views/CustomerFavorites.vue"),
          meta: { title: "商品收藏" },
        },
        {
          path: "orders",
          component: () => import("@/views/CustomerOrders.vue"),
          meta: { title: "我的订单" },
        },
        {
          path: "messages",
          component: () => import("@/views/CustomerMessages.vue"),
          meta: { title: "消息中心" },
        },
        {
          path: "addresses",
          component: () => import("@/views/CustomerAddresses.vue"),
          meta: { title: "收货地址" },
        },
        {
          path: "profile",
          component: () => import("@/views/Profile.vue"),
          meta: { title: "个人资料" },
        },
        {
          path: "password",
          component: () => import("@/views/Password.vue"),
          meta: { title: "账号安全" },
        },
        {
          path: "offers",
          component: () => import("@/views/CustomerMall.vue"),
          meta: { title: "优惠团购", mallMode: "offers" },
        },
        {
          path: "help",
          component: () => import("@/views/CustomerMall.vue"),
          meta: { title: "公告帮助", mallMode: "help", public: true },
        },
        {
          path: "feedback",
          component: () => import("@/views/CustomerMall.vue"),
          meta: { title: "意见反馈", mallMode: "feedback" },
        },
      ],
    },
    {
      path: "/:pathMatch(.*)*",
      component: () => import("@/views/StoreNotFound.vue"),
      meta: { public: true, title: "页面不存在" },
    },
  ],
});
router.beforeEach((to, from) => {
  stopWindowRestore();
  setAuthScope("buyer");
  saveMallScroll(from.fullPath);
  const canonical = canonicalPath(to.path);
  if (canonical !== to.path)
    return { path: canonical, query: to.query, hash: to.hash, replace: true };
  const normalized = normalizedLoginRoute(to, "buyer", router);
  if (normalized) return { ...normalized, replace: true };
  const miniPublic =
    to.path === "/mini-store" && !["profile"].includes(to.query.tab);
  if (
    !getToken() &&
    !isLoginPage(to) &&
    !(
      to.meta.public &&
      (!to.path.startsWith("/mini-store/") || to.path.endsWith("/help"))
    ) &&
    !miniPublic
  )
    return loginDestination(to, "buyer", router);
  document.title = `${to.meta.title || "优选商城"} · 优选商城`;
});
router.afterEach(async (to) => {
  if (backNavigationPending) {
    restorableBackPath = to.fullPath;
    await restoreMallScroll(to.fullPath, { force: true });
    clearRestorableBackPathAfterRestore(to.fullPath);
  }
  backNavigationPending = false;
});
export default router;
