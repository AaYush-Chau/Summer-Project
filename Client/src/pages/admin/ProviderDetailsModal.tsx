import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, FileText, X, ZoomIn, ZoomOut } from "lucide-react";
import { getDocument, reviewProvider } from "../../api/providerAdmin.api";
import type { Provider } from "../../api/providerAdmin.api";
import { ProviderAvatar } from "./ProviderAvatar";
import { StatusBadge } from "./StatusBadge";

const button =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3A73A] disabled:cursor-not-allowed disabled:opacity-50";

function Modal({
  title,
  onClose,
  locked = false,
  wide = false,
  children,
}: {
  title: string;
  onClose: () => void;
  locked?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    if (ref.current && !ref.current.open) {
      ref.current.showModal();
    }
    return () => previous?.focus();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        if (!locked) onClose();
      }}
      onClose={(e) => {
        if (e.target !== e.currentTarget || e.currentTarget.open) return;
        if (locked) e.currentTarget.showModal();
        else onClose();
      }}
      className={`m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-3xl bg-white p-5 text-[#16233B] shadow-2xl backdrop:bg-[#16233B]/60 sm:p-7 ${
        wide ? "max-w-4xl" : "max-w-md"
      }`}
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="min-w-0 break-words text-xl font-bold">{title}</h2>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          disabled={locked}
          className={`${button} border border-slate-200 !px-2.5`}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

function DocumentViewer({
  providerId,
  doc,
  onClose,
}: {
  providerId: string;
  doc: { key: string; name: string };
  onClose: () => void;
}) {
  const [url, setUrl] = useState("");
  const [zoom, setZoom] = useState(100);

  const { data, isError, refetch } = useQuery({
    queryKey: ["provider-document", providerId, doc.key],
    queryFn: ({ signal }) => getDocument(providerId, doc.key, signal),
    gcTime: 0,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (!data) return;
    const next = URL.createObjectURL(data);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [data]);

  const isImage = [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "image/webp",
  ].includes(data?.type ?? "");
  const isPdf = data?.type === "application/pdf";

  return (
    <Modal title={doc.name} onClose={onClose} wide>
      {isError ? (
        <div role="alert" className="py-12 text-center">
          <p className="mb-3 text-sm">This document could not be loaded.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className={`${button} bg-[#16233B] text-white`}
          >
            Retry
          </button>
        </div>
      ) : !url ? (
        <div
          role="status"
          aria-label="Loading document"
          className="h-80 animate-pulse rounded-2xl bg-slate-100 motion-reduce:animate-none"
        />
      ) : isImage ? (
        <>
          <div className="mb-3 flex items-center justify-end gap-2">
            <button
              type="button"
              aria-label="Zoom out"
              disabled={zoom <= 50}
              onClick={() => setZoom(zoom - 25)}
              className={`${button} border`}
            >
              <ZoomOut size={16} />
            </button>
            <span className="w-14 text-center text-sm tabular-nums">
              {zoom}%
            </span>
            <button
              type="button"
              aria-label="Zoom in"
              disabled={zoom >= 300}
              onClick={() => setZoom(zoom + 25)}
              className={`${button} border`}
            >
              <ZoomIn size={16} />
            </button>
          </div>
          <div
            tabIndex={0}
            className="max-h-[65dvh] overflow-auto rounded-2xl bg-slate-100"
          >
            <img
              src={url}
              alt={doc.name}
              className="mx-auto max-w-none"
              style={{ width: `${zoom}%` }}
            />
          </div>
        </>
      ) : isPdf ? (
        <>
          <iframe
            src={url}
            title={doc.name}
            className="h-[65dvh] w-full rounded-2xl border"
          />
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-sm font-semibold underline"
          >
            Open PDF in a new tab
          </a>
        </>
      ) : (
        <p className="py-12 text-center text-sm text-slate-500">
          Preview is not available for this file format.
        </p>
      )}
    </Modal>
  );
}

const Section = ({
  title,
  items,
}: {
  title: string;
  items: [string, string | undefined][];
}) => (
  <section className="mb-5 rounded-2xl border border-slate-200 p-4">
    <h3 className="mb-3 font-bold">{title}</h3>
    <dl className="grid gap-3 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-slate-500">{label}</dt>
          <dd className="break-words text-sm font-medium capitalize">
            {value || "Not provided"}
          </dd>
        </div>
      ))}
    </dl>
  </section>
);

export function ProviderDetailsModal({
  provider,
  onClose,
  onReviewed,
}: {
  provider: Provider;
  onClose: () => void;
  onReviewed: (message: string) => void;
}) {
  const queryClient = useQueryClient();
  const [doc, setDoc] = useState<{ key: string; name: string } | null>(null);
  const [action, setAction] = useState<"approve" | "reject" | null>(null);
  const [reason, setReason] = useState("");
  const [confirming, setConfirming] = useState(false);

  const mutation = useMutation({
    mutationFn: reviewProvider,
    onSuccess: async (_, input) => {
      await queryClient.invalidateQueries({ queryKey: ["admin-providers"] });
      onReviewed(`${provider.name} was ${input.status}.`);
    },
    onError: () =>
      queryClient.invalidateQueries({ queryKey: ["admin-providers"] }),
  });

  const cancel = () => {
    setAction(null);
    setConfirming(false);
    mutation.reset();
  };

  const errorMessage =
    (mutation.error as { response?: { data?: { message?: string } } } | null)
      ?.response?.data?.message ?? "The action failed. Please try again.";

  return (
    <Modal title={provider.name} onClose={onClose} wide>
      <div className="mb-5 flex items-center gap-4">
        <ProviderAvatar p={provider} className="h-20 w-20 text-2xl" />
        <StatusBadge status={provider.verificationStatus} />
      </div>

      <Section
        title="Personal Information"
        items={[
          ["Full name", provider.name],
          ["Email", provider.email],
          ["Phone", provider.phone],
          [
            "Date of birth",
            provider.dob
              ? new Date(provider.dob).toLocaleDateString(undefined, {
                  timeZone: "UTC",
                })
              : undefined,
          ],
        ]}
      />

      <Section
        title="Professional Information"
        items={[
          ["Service category", provider.service],
          [
            "Experience",
            provider.experience === undefined
              ? undefined
              : `${provider.experience} years`,
          ],
          [
            "Expected price",
            provider.price === undefined
              ? undefined
              : `NPR ${provider.price.toLocaleString()}`,
          ],
          ["Availability", provider.availability],
        ]}
      />

      <h3 className="mb-3 font-bold">Verification Documents</h3>
      {provider.documents?.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {provider.documents.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setDoc(item)}
              className="rounded-2xl border border-slate-200 bg-[#F7F4EE] p-4 text-left transition hover:border-[#E3A73A]"
            >
              <FileText aria-hidden="true" className="mb-3 text-[#E3A73A]" />
              <span className="block break-words text-sm font-semibold">
                {item.name}
              </span>
              <span className="mt-2 inline-flex items-center gap-1 text-xs text-slate-500">
                <Eye size={14} /> View securely
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No documents were submitted.</p>
      )}

      {provider.verificationStatus === "rejected" && (
        <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">
          <strong>Rejection reason:</strong>{" "}
          {provider.rejectionReason || "Not recorded"}
        </p>
      )}

      {provider.verificationStatus === "pending" && (
        <div className="mt-6 flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setAction("reject")}
            className={`${button} border border-[#F26B5E] text-[#B9473B]`}
          >
            Reject Application
          </button>
          <button
            type="button"
            onClick={() => setAction("approve")}
            className={`${button} bg-[#16233B] text-white`}
          >
            Approve Application
          </button>
        </div>
      )}

      {doc && (
        <DocumentViewer
          providerId={provider._id}
          doc={doc}
          onClose={() => setDoc(null)}
        />
      )}

      {action && (
        <Modal
          title={
            action === "approve"
              ? "Approve application?"
              : "Reject application"
          }
          onClose={cancel}
          locked={mutation.isPending}
        >
          {action === "approve" ? (
            <p className="text-sm">
              Approving makes {provider.name} eligible to appear in customer
              searches.
            </p>
          ) : confirming ? (
            <div className="text-sm">
              <p>
                The provider will see this reason and can correct and resubmit:
              </p>
              <p className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-[#F7F4EE] p-3">
                {reason.trim()}
              </p>
            </div>
          ) : (
            <label className="block text-sm font-semibold">
              Reason for rejection (required)
              <textarea
                autoFocus
                rows={4}
                maxLength={500}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 p-3 font-normal"
              />
              <span className="text-xs font-normal text-slate-500">
                {reason.length}/500
              </span>
            </label>
          )}

          {mutation.isError && (
            <p role="alert" className="mt-3 text-sm text-red-700">
              {errorMessage}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              disabled={mutation.isPending}
              onClick={confirming ? () => setConfirming(false) : cancel}
              className={`${button} border`}
            >
              {confirming ? "Back" : "Cancel"}
            </button>
            <button
              type="button"
              disabled={
                mutation.isPending || (action === "reject" && !reason.trim())
              }
              onClick={() => {
                if (action === "reject" && !confirming) {
                  return setConfirming(true);
                }
                mutation.mutate({
                  id: provider._id,
                  status: action === "approve" ? "approved" : "rejected",
                  reason: action === "reject" ? reason.trim() : undefined,
                });
              }}
              className={`${button} text-white ${
                action === "approve" ? "bg-[#16233B]" : "bg-[#B9473B]"
              }`}
            >
              {mutation.isPending
                ? "Processing..."
                : action === "approve"
                  ? "Confirm Approval"
                  : confirming
                    ? "Confirm Rejection"
                    : "Continue"}
            </button>
          </div>
        </Modal>
      )}
    </Modal>
  );
}