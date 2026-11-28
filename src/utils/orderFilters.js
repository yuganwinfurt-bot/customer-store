export const orderStatuses = [
  ["all", "全部订单"],
  ["unpaid", "待付款"],
  ["paid", "待发货"],
  ["shipped", "待收货"],
  ["review", "待评价"],
  ["completed", "已完成"],
  ["after_sale", "售后"],
];
export function validOrderStatus(value) {
  return orderStatuses.some(([key]) => key === value) ? value : "all";
}
export function matchesOrderStatus(order, status, canReview) {
  if (status === "all") return true;
  if (status === "after_sale") return Boolean(order.after_sale);
  if (status === "review")
    return canReview
      ? canReview(order)
      : order.status === "completed" && !order.reviewed;
  return order.status === status;
}
