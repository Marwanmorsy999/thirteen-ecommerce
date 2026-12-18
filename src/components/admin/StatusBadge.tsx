import type { OrderStatus } from "@/lib/admin-api";
import { formatOrderStatus } from "@/lib/order-status";

const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  confirmed: "bg-blue-100 text-blue-900",
  packed: "bg-violet-100 text-violet-900",
  shipped: "bg-sky-100 text-sky-900",
  delivered: "bg-emerald-100 text-emerald-900",
  cancelled: "bg-red-100 text-red-900",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap px-2 py-1 text-[9px] uppercase tracking-wider ${statusStyles[status]}`}
    >
      {formatOrderStatus(status)}
    </span>
  );
}
