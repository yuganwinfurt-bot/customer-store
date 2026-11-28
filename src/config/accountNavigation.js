export const accountNavigation = [
  { path: "/account", label: "个人中心", icon: "user" },
  { path: "/orders", label: "我的订单", icon: "box" },
  { path: "/favorites", label: "我的收藏", icon: "heart" },
  { path: "/messages", label: "我的消息", icon: "bell" },
  { path: "/offers", label: "优惠团购", icon: "ticket" },
  { path: "/addresses", label: "收货地址", icon: "pin" },
  { path: "/profile", label: "个人资料", icon: "user" },
  { path: "/password", label: "账号安全", icon: "shield" },
  { path: "/feedback", label: "意见反馈", icon: "edit" },
  { path: "/help", label: "公告与帮助", icon: "info" },
  { action: "support", label: "联系客服", icon: "headset" },
];
export const accountPaths = new Set(
  accountNavigation.map((x) => x.path).filter(Boolean),
);
