import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowLeft, RefreshCw, Search } from "lucide-react";
import { getProviders } from "../../api/providerAdmin.api";
import type { Provider } from "../../api/providerAdmin.api";
import { ProviderAvatar } from "./ProviderAvatar";
import { ProviderDetailsModal } from "./ProviderDetailsModal";
import { StatusBadge } from "./StatusBadge";

const control = "rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm";

const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString() : "—";

const time = (p: Provider) => (p.submittedAt ? Date.parse(p.submittedAt) : 0);

export default function AdminProviders() {
  const [search, setSearch] = useState("");
  const [service, setService] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const {
    data: providers = [],
    isPending,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["admin-providers"],
    queryFn: getProviders,
  });

  const term = search.trim().toLowerCase();
  const visible = providers
    .filter(
      (p) =>
        (service === "all" || p.service === service) &&
        (status === "all" || p.verificationStatus === status) &&
        [p.name, p.email, p.phone].some((v) =>
          (v ?? "").toLowerCase().includes(term)
        )
    )
    .sort((a, b) =>
      sort === "newest" ? time(b) - time(a) : time(a) - time(b)
    );

  const count = (s: string) =>
    providers.filter((p) => p.verificationStatus === s).length;

  const cards = [
    ["Total Providers", providers.length, "all"],
    ["Pending Verification", count("pending"), "pending"],
    ["Approved Providers", count("approved"), "approved"],
    ["Rejected Applications", count("rejected"), "rejected"],
  ] as const;

  const selected = providers.find((p) => p._id === selectedId);

  const view = (p: Provider) => (
    <button
      type="button"
      aria-label={`View details for ${p.name}`}
      onClick={() => {
        setNotice("");
        setSelectedId(p._id);
      }}
      className="whitespace-nowrap rounded-lg bg-[#16233B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#263B60]"
    >
      View Details
    </button>
  );

  return (
    <main className="min-h-screen bg-[#F7F4EE] px-4 py-8 text-[#16233B] sm:px-6">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/admin/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold"
        >
          <ArrowLeft size={16} /> Dashboard
        </Link>

        <div className="my-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold">Provider Management</h1>
            <p className="text-sm text-slate-500">
              Review applications and verify service providers.
            </p>
          </div>
          <button
            type="button"
            disabled={isFetching}
            onClick={() => refetch()}
            className={`${control} inline-flex items-center gap-2 font-semibold disabled:opacity-50`}
          >
            <RefreshCw
              size={16}
              className={
                isFetching ? "animate-spin motion-reduce:animate-none" : ""
              }
            />{" "}
            Refresh
          </button>
        </div>

        {notice && (
          <p
            role="status"
            className="mb-4 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800"
          >
            {notice}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {cards.map(([label, value, filter]) => (
            <button
              key={label}
              type="button"
              aria-pressed={status === filter}
              onClick={() => setStatus(filter)}
              className={`rounded-2xl border-2 bg-white p-5 text-left shadow-sm transition ${
                status === filter
                  ? "border-[#E3A73A]"
                  : "border-transparent hover:border-slate-200"
              }`}
            >
              <span className="block text-sm text-slate-500">{label}</span>
              <span className="mt-2 block text-3xl font-bold">
                {isPending || isError ? "—" : value}
              </span>
            </button>
          ))}
        </div>

        <div className="my-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto]">
          <label className={`${control} flex items-center gap-2`}>
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              aria-label="Search by name, email or phone"
              placeholder="Search name, email or phone"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full min-w-0 outline-none"
            />
          </label>
          <select
            aria-label="Service category"
            value={service}
            onChange={(e) => setService(e.target.value)}
            className={control}
          >
            <option value="all">All services</option>
            <option value="plumber">Plumbing</option>
            <option value="electrician">Electrical</option>
            <option value="cleaner">Cleaning</option>
            <option value="painter">Painting</option>
          </select>
          <select
            aria-label="Verification status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={control}
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="not_submitted">Not submitted</option>
          </select>
          <select
            aria-label="Sort applications"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className={control}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        {isPending ? (
          <div
            role="status"
            aria-label="Loading providers"
            className="space-y-3"
          >
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-16 animate-pulse rounded-2xl bg-white motion-reduce:animate-none"
              />
            ))}
          </div>
        ) : isError ? (
          <div role="alert" className="rounded-2xl bg-white p-10 text-center">
            <p className="mb-3">Unable to load providers.</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-xl bg-[#16233B] px-4 py-2 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : visible.length === 0 ? (
          <p className="rounded-2xl bg-white p-10 text-center text-slate-500">
            No applications match this view.
          </p>
        ) : (
          <>
            <div className="hidden overflow-x-auto rounded-2xl bg-white shadow-sm lg:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    {[
                      "Provider",
                      "Service",
                      "Contact",
                      "Experience",
                      "Price",
                      "Submitted",
                      "Status",
                      "Action",
                    ].map((h) => (
                      <th key={h} scope="col" className="p-4">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((p) => (
                    <tr
                      key={p._id}
                      className="border-t border-slate-100 hover:bg-slate-50"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <ProviderAvatar p={p} />
                          <strong>{p.name}</strong>
                        </div>
                      </td>
                      <td className="p-4 capitalize">
                        {p.service || "Not submitted"}
                      </td>
                      <td className="p-4">
                        {p.email}
                        <span className="block text-slate-500">
                          {p.phone ?? "—"}
                        </span>
                      </td>
                      <td className="p-4">
                        {p.experience === undefined ? "—" : `${p.experience} yrs`}
                      </td>
                      <td className="p-4">
                        {p.price === undefined
                          ? "—"
                          : `NPR ${p.price.toLocaleString()}`}
                      </td>
                      <td className="p-4">{formatDate(p.submittedAt)}</td>
                      <td className="p-4">
                        <StatusBadge status={p.verificationStatus} />
                      </td>
                      <td className="p-4">{view(p)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="grid gap-3 sm:grid-cols-2 lg:hidden">
              {visible.map((p) => (
                <li
                  key={p._id}
                  className="min-w-0 rounded-2xl bg-white p-4 text-sm shadow-sm"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <ProviderAvatar p={p} />
                    <strong className="min-w-0 break-words">{p.name}</strong>
                  </div>
                  <p className="capitalize">
                    {p.service || "Not submitted"} ·{" "}
                    {p.experience === undefined ? "—" : `${p.experience} yrs`} ·{" "}
                    {p.price === undefined
                      ? "—"
                      : `NPR ${p.price.toLocaleString()}`}
                  </p>
                  <p className="break-all text-slate-500">
                    {p.email}
                    <br />
                    {p.phone ?? "—"}
                  </p>
                  <p className="my-2 text-slate-500">
                    Submitted {formatDate(p.submittedAt)}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge status={p.verificationStatus} />
                    {view(p)}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {selected && (
        <ProviderDetailsModal
          key={selected._id}
          provider={selected}
          onClose={() => setSelectedId(null)}
          onReviewed={(message) => {
            setSelectedId(null);
            setNotice(message);
          }}
        />
      )}
    </main>
  );
}