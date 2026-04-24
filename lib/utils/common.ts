export function formatCurrency(amount: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
  }).format(amount);
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function getSubscriptionStatusColor(
  status: string,
): "green" | "red" | "amber" {
  if (status === "active") return "green";
  if (status === "cancelled" || status === "lapsed") return "red";
  return "amber";
}
