import { apiBaseUrl } from "./apiBase.js";
/** Normalize display URLs in memory; never update persisted product records. */
export function mediaUrl(value) {
  return mediaUrlForApi(value, apiBaseUrl);
}
export function mediaUrlForApi(value, apiBase) {
  if (typeof value !== "string" || !value.trim()) return "";
  const source = value.trim();
  if (
    /^data:image\/(?:png|jpeg|gif|webp|avif|svg\+xml)[;,]/i.test(source) ||
    source.startsWith("blob:")
  )
    return source;
  try {
    const url = new URL(source, window.location.origin);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password
    )
      return "";
    if (url.hostname === "yanxuan.nosdn.127.net") {
      url.protocol = "https:";
      return url.href;
    }
    const local = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
    const path = url.pathname.replace(
      /^\/(?:ecommerce|store)(?=\/(?:uploads|api)\/)/,
      "",
    );
    if (
      (source.startsWith("/") || local) &&
      /^\/(uploads|api\/mall\/media)\//.test(path)
    ) {
      if (path.startsWith('/uploads/')) {
        const origin = new URL(apiBase || '/', window.location.origin).origin;
        return (origin === window.location.origin ? '' : origin) + path + url.search + url.hash;
      }
      return apiBase + path + url.search + url.hash;
    }
    return url.href;
  } catch {
    return "";
  }
}
export function normalizeMedia(payload) {
  if (Array.isArray(payload)) {
    payload.forEach(normalizeMedia);
    return payload;
  }
  if (!payload || typeof payload !== "object") return payload;
  for (const [key, value] of Object.entries(payload)) {
    if (
      ["image_url", "avatar", "product_image", "thumbnail_url"].includes(key) &&
      typeof value === "string"
    )
      payload[key] = mediaUrl(value);
    else if (key === "image_urls" && Array.isArray(value))
      payload[key] = value.map(mediaUrl).filter(Boolean);
    else if (value && typeof value === "object") normalizeMedia(value);
  }
  return payload;
}
