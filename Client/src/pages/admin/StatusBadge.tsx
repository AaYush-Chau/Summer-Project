import type { Status } from "../../api/providerAdmin.api";

const styles: Record<Status, string> = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  approved: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  rejected: "bg-red-50 text-red-800 ring-red-200",
  not_submitted: "bg-slate-100 text-slate-700 ring-slate-200",
};

export const StatusBadge = ({ status }: { status: Status }) => (
  <span
    className={`inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ${styles[status]}`}
  >
    {status.replace("_", " ")}
  </span>
);