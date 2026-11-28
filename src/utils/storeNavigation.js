export const pcPaths = {
  "/manager/store": "/shop",
  "/manager/cart": "/cart",
  "/manager/favorites": "/favorites",
  "/manager/my-orders": "/orders",
  "/manager/messages": "/messages",
  "/manager/addresses": "/addresses",
  "/manager/offers": "/offers",
  "/manager/help": "/help",
  "/manager/feedback": "/feedback",
  "/manager/profile": "/profile",
  "/manager/password": "/password",
};
export function canonicalPath(path) {
  return (
    pcPaths[path] || path.replace(/^\/manager\/store\/products\//, "/products/")
  );
}
export function preferredVersion() {
  try {
    const saved = localStorage.getItem("store.display-version");
    if (["pc", "mini"].includes(saved)) return saved;
  } catch {}
  return window.matchMedia("(max-width:767px)").matches ? "mini" : "pc";
}
export function versionDestination(route, version, depth = 0) {
  let path = canonicalPath(route.path),
    query = { ...route.query };
  if (version === "pc") {
    if (path === "/mini-store") {
      path =
        query.tab === "login"
          ? "/login"
          : query.tab === "profile"
            ? "/account"
            : "/shop";
      delete query.tab;
    } else
      path = path
        .replace(/^\/mini-store\/products\//, "/products/")
        .replace(/^\/mini-store\//, "/");
  } else {
    if (path === "/account") {
      path = "/mini-store";
      query.tab = "profile";
    } else if (path === "/categories") {
      path = "/mini-store";
      query.tab = "category";
    } else if (path === "/shop") path = "/mini-store";
    else if (["/login", "/register"].includes(path)) {
      path = "/mini-store";
      query.tab = "login";
    } else if (!path.startsWith("/mini-store")) path = "/mini-store" + path;
  }
  if (query.next) {
    if (
      depth >= 8 ||
      typeof query.next !== "string" ||
      !query.next.startsWith("/") ||
      query.next.startsWith("//") ||
      /[\\\x00-\x1f]/.test(query.next)
    )
      delete query.next;
    else
      try {
        const u = new URL(query.next, window.location.origin);
        if (u.origin !== window.location.origin) delete query.next;
        else {
          const nested = versionDestination(
            { path: u.pathname, query: Object.fromEntries(u.searchParams) },
            version,
            depth + 1,
          );
          const params = new URLSearchParams(
            Object.entries(nested.query).filter(([, v]) => v != null),
          );
          query.next = nested.path + (params.size ? "?" + params : "");
        }
      } catch {
        delete query.next;
      }
  }
  return { path, query, hash: route.hash || "" };
}
export function switchVersion(router, route, version) {
  try {
    localStorage.setItem("store.display-version", version);
  } catch {}
  return router.push(versionDestination(route, version));
}
