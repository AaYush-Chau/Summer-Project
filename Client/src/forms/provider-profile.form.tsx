import { useEffect, useRef, useState } from "react";
import type {
  ChangeEvent,
  ComponentType,
  DragEvent,
  FormEvent,
  ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createProviderProfile,
  getProviderProfile,
  updateProviderProfile,
} from "../api/provider.api";

/* ---------- Icons (inline, Lucide-style; no extra dependency) ---------- */
type IconProps = { className?: string };

const Svg = ({
  className,
  children,
}: IconProps & { children: ReactNode }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    {children}
  </svg>
);

const MailIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </Svg>
);

const CalendarIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <rect x="3" y="4" width="18" height="17" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </Svg>
);

const WrenchIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <path d="M14.7 6.3a4 4 0 0 0 5 5L21 12.6a2 2 0 0 1 0 2.8l-5.6 5.6a2 2 0 0 1-2.8 0l-9.6-9.6a2 2 0 0 1 0-2.8L8.6 3a2 2 0 0 1 2.8 0z" />
  </Svg>
);

const BriefcaseIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" />
  </Svg>
);

const WalletIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2H5" />
    <circle cx="16.5" cy="14" r="1" />
  </Svg>
);

const ChevronDownIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <path d="m6 9 6 6 6-6" />
  </Svg>
);

const CameraIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
    <circle cx="12" cy="13" r="3.5" />
  </Svg>
);

const UploadIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <path d="m17 8-5-5-5 5" />
    <path d="M12 3v12" />
  </Svg>
);

const AlertIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v5M12 16.5v.01" />
  </Svg>
);

const CheckCircleIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8.5 12.5 2.5 2.5 4.5-5" />
  </Svg>
);

const CheckIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <path d="M20 6 9 17l-5-5" />
  </Svg>
);

const ShieldCheckIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <path d="M12 3 5 6v5c0 4.5 3 8.2 7 10 4-1.8 7-5.5 7-10V6z" />
    <path d="m9 12 2 2 4-4" />
  </Svg>
);

const FileTextIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <path d="M14 2v6h6M8 13h8M8 17h5" />
  </Svg>
);

const ImageIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="9" cy="9" r="2" />
    <path d="m21 15-5-5L5 21" />
  </Svg>
);

const RefreshIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <path d="M21 12a9 9 0 1 1-2.64-6.36L21 8" />
    <path d="M21 3v5h-5" />
  </Svg>
);

const TrashIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <path d="M3 6h18" />
    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
  </Svg>
);

const UserCheckIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <circle cx="9" cy="7" r="4" />
    <path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
    <path d="m16 11 2 2 4-4" />
  </Svg>
);

const LockIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </Svg>
);

const InfoIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 16v-4M12 8h.01" />
  </Svg>
);

const ClockIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Svg>
);

const LogOutIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="m16 17 5-5-5-5" />
    <path d="M21 12H9" />
  </Svg>
);

/* ---------- Validation (pure, client-side only) ---------- */
type DocumentField =
  | "citizenshipFront"
  | "citizenshipBack"
  | "professionalCertificate";

type FieldName =
  | "email"
  | "dob"
  | "service"
  | "experience"
  | "price"
  | "profileImage"
  | DocumentField
  | "agreement";

type FormErrors = Partial<Record<FieldName, string>>;
type DocumentFiles = Record<DocumentField, File | null>;

const EMPTY_DOCUMENTS: DocumentFiles = {
  citizenshipFront: null,
  citizenshipBack: null,
  professionalCertificate: null,
};

const FIELD_ORDER: FieldName[] = [
  "email",
  "dob",
  "service",
  "experience",
  "price",
  "profileImage",
  "citizenshipFront",
  "citizenshipBack",
  "professionalCertificate",
  "agreement",
];

const SERVICE_VALUES = ["plumber", "electrician", "cleaner", "painter"];
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/jpg"];
const CERTIFICATE_TYPES = [...ALLOWED_IMAGE_TYPES, "application/pdf"];
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MIN_AGE = 18;
const MIN_DOB_YEARS = 100;
const MAX_EXPERIENCE = 50;
const MIN_PRICE = 1;
const MAX_PRICE = 1_000_000;

/**
 * Verification files are sent with the profile request.
 * The backend Multer configuration must accept these field names.
 */
const SEND_VERIFICATION_DOCUMENTS = true;

const IMAGE_ACCEPT = "image/png,image/jpeg,image/jpg";
const CERTIFICATE_ACCEPT = `${IMAGE_ACCEPT},application/pdf`;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type ProviderStatus = {
  verificationStatus: string;
  rejectionReason: string | null;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const readProviderStatus = (response: unknown): ProviderStatus => {
  let payload: unknown = response;

  if (isRecord(payload) && "data" in payload) {
    payload = payload.data;
  }

  if (isRecord(payload) && "provider" in payload) {
    payload = payload.provider;
  }

  if (isRecord(payload) && "profile" in payload) {
    payload = payload.profile;
  }

  if (!isRecord(payload)) {
    return {
      verificationStatus: "not_submitted",
      rejectionReason: null,
    };
  }

  const rawStatus = payload.verificationStatus;
  const rawReason = payload.rejectionReason;

  return {
    verificationStatus:
      typeof rawStatus === "string" && rawStatus.trim()
        ? rawStatus.trim().toLowerCase()
        : "not_submitted",
    rejectionReason:
      typeof rawReason === "string" && rawReason.trim() ? rawReason : null,
  };
};

const getApiErrorMessage = (error: unknown): string | undefined => {
  if (!isRecord(error) || !isRecord(error.response)) {
    return undefined;
  }

  const responseData = error.response.data;
  if (!isRecord(responseData)) {
    return undefined;
  }

  const message = responseData.message;
  return typeof message === "string" && message.trim() ? message : undefined;
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Maximum selectable DOB — exactly MIN_AGE years before today.
 * Recomputed on every render so it stays accurate.
 */
const getMaxDob = () => {
  const now = new Date();
  const maxDate = new Date(
    now.getFullYear() - MIN_AGE,
    now.getMonth(),
    now.getDate()
  );

  return `${maxDate.getFullYear()}-${pad(maxDate.getMonth() + 1)}-${pad(
    maxDate.getDate()
  )}`;
};

/** Reasonable historical floor for the date picker. */
const getMinDob = () => {
  const now = new Date();
  return `${now.getFullYear() - MIN_DOB_YEARS}-01-01`;
};

const validateEmail = (value: string) => {
  const trimmed = value.trim();

  if (!trimmed) return "Please enter your email address.";
  if (!EMAIL_REGEX.test(trimmed)) return "Please enter a valid email address.";
};

const validateDob = (value: string) => {
  if (!value) return "Please select your date of birth.";

  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return "Please select your date of birth.";

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const birth = new Date(y, m - 1, d);

  if (birth > today) return "Date of birth cannot be in the future.";

  const eighteenth = new Date(y + MIN_AGE, m - 1, d);
  if (eighteenth > today) {
    return "You must be at least 18 years old to register as a professional.";
  }
};

const validateService = (value: string) => {
  if (!SERVICE_VALUES.includes(value)) {
    return "Please select your primary service.";
  }
};

const validateExperience = (value: string) => {
  if (value.trim() === "") return "Please enter your years of experience.";

  const n = Number(value);
  if (Number.isNaN(n) || !Number.isFinite(n)) {
    return "Please enter a valid number of years.";
  }
  if (n < 0) return "Experience cannot be negative.";
  if (!Number.isInteger(n)) {
    return "Please enter a valid number of years.";
  }
  if (n > MAX_EXPERIENCE) return "Experience cannot exceed 50 years.";
};

const validatePrice = (value: string) => {
  const trimmed = value.trim();
  if (trimmed === "") return "Please enter your Starting price.";

  const n = Number(trimmed);
  if (Number.isNaN(n) || !Number.isFinite(n)) {
    return "Please enter a valid hourly price.";
  }
  if (n < MIN_PRICE) return "Starting price must be greater than 0.";
  if (n > MAX_PRICE) return "Please enter a reasonable hourly price.";
};

const validateImage = (file: File | null) => {
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    return "Please select a valid image file.";
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Only JPG and PNG images are allowed.";
  }
  if (file.size > MAX_FILE_BYTES) {
    return "Profile image must be smaller than 5MB.";
  }
};

const validateCitizenshipSide = (
  file: File | null,
  side: "front" | "back"
) => {
  if (!file) {
    return `Please upload the ${side} side of your citizenship document.`;
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Only JPG and PNG images are allowed.";
  }
  if (file.size > MAX_FILE_BYTES) return "File must be smaller than 5MB.";
};

const validateCertificate = (file: File | null) => {
  if (!file) return;
  if (!CERTIFICATE_TYPES.includes(file.type)) {
    return "Only JPG, PNG or PDF files are allowed.";
  }
  if (file.size > MAX_FILE_BYTES) return "File must be smaller than 5MB.";
};

const validateAgreement = (accepted: boolean) => {
  if (!accepted) {
    return "Please confirm that your documents are genuine and belong to you.";
  }
};

const formatFileSize = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/* ---------- Shared styles ---------- */
const inputBase =
  "w-full h-12 pl-11 pr-11 rounded-xl border text-sm text-[#16233B] placeholder:text-gray-400 outline-none transition-all duration-200 focus:ring-4";

const inputOk =
  "border-gray-200 bg-white hover:border-gray-300 focus:border-[#E3A73A] focus:bg-[#FFFDF8] focus:ring-[#E3A73A]/20 focus:shadow-md focus:shadow-[#E3A73A]/10";

const inputBad =
  "border-[#F26B5E]/50 bg-[#F26B5E]/5 hover:border-[#F26B5E] focus:border-[#F26B5E] focus:ring-[#F26B5E]/15";

const labelClass = "mb-2 block text-sm font-semibold text-[#16233B]";
const helperClass = "mt-1.5 text-xs text-[#6B7280]";

const leftIconClass =
  "pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 transition-all duration-200 group-focus-within:scale-110 group-hover:scale-110";

const buttonSecondary =
  "inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#16233B]/10 bg-white px-3.5 text-xs font-semibold text-[#16233B] shadow-sm transition-all duration-200 hover:-translate-y-px hover:border-[#16233B]/25 hover:shadow active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#16233B]/10 disabled:pointer-events-none disabled:opacity-50";

const buttonDanger =
  "inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-[#6B7280] transition-all duration-200 hover:bg-[#F26B5E]/10 hover:text-[#F26B5E] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#F26B5E]/15 disabled:pointer-events-none disabled:opacity-50";

const controlClass = (hasError: boolean, extra = "") =>
  `${inputBase} ${hasError ? inputBad : inputOk} ${extra}`.trim();

const pageStyles = `
  @keyframes gs-rise {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes gs-fade {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes gs-msg {
    from { opacity: 0; transform: translateY(-3px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes gs-scale {
    from { opacity: 0; transform: scale(0.94); }
    to { opacity: 1; transform: scale(1); }
  }
  @keyframes gs-spin {
    to { transform: rotate(360deg); }
  }
  @keyframes gs-pulse {
    0%, 100% { opacity: 0.35; transform: scale(0.94); }
    50% { opacity: 0.85; transform: scale(1.06); }
  }
  @keyframes gs-progress {
    from { width: 0; }
    to { width: 100%; }
  }
  .gs-card { animation: gs-rise 0.6s ease-out both; }
  .gs-header { animation: gs-fade 0.7s ease-out 0.15s both; }
  .gs-step { animation: gs-rise 0.5s ease-out both; }
  .gs-fade-in { animation: gs-fade 0.35s ease-out both; }
  .gs-preview { animation: gs-scale 0.45s ease-out both; }
  .gs-check { animation: gs-scale 0.25s ease-out both; }
  .gs-msg { animation: gs-msg 0.2s ease-out both; }
  .gs-spinner { animation: gs-spin 0.8s linear infinite; }
  .gs-pulse { animation: gs-pulse 1.8s ease-in-out infinite; }
  .gs-progress { animation: gs-progress 1.1s ease-out both; }
  .gs-no-spin::-webkit-outer-spin-button,
  .gs-no-spin::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
  .gs-no-spin { -moz-appearance: textfield; appearance: textfield; }
  @media (prefers-reduced-motion: reduce) {
    .gs-root *, .gs-root *::before, .gs-root *::after {
      transition-duration: 0.01ms !important;
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      scroll-behavior: auto !important;
    }
    .gs-root .gs-spinner {
      animation-duration: 2.4s !important;
      animation-iteration-count: infinite !important;
    }
  }
`;

const ValidTick = () => (
  <CheckCircleIcon className="gs-msg pointer-events-none absolute right-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#B9801A]" />
);

const FieldError = ({
  id,
  message,
}: {
  id: string;
  message: string;
}) => (
  <p
    id={id}
    role="alert"
    className="gs-msg mt-1.5 flex items-start gap-1.5 text-xs font-medium text-[#16233B]"
  >
    <AlertIcon className="mt-px h-3.5 w-3.5 shrink-0 text-[#F26B5E]" />
    <span>{message}</span>
  </p>
);

/* ---------- Object URL preview hook ---------- */
const useObjectPreview = (file: File | null) => {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) {
      setUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return url;
};

/* ---------- Layout primitives ---------- */
type FormSectionProps = {
  index: string;
  title: string;
  description?: string;
  icon: ComponentType<IconProps>;
  delay: string;
  highlight?: boolean;
  children: ReactNode;
};

const FormSection = ({
  index,
  title,
  description,
  icon: Icon,
  delay,
  highlight = false,
  children,
}: FormSectionProps) => {
  const headingId = `section-${index}-title`;

  return (
    <section
      aria-labelledby={headingId}
      className={`group gs-step relative overflow-hidden rounded-[1.75rem] border bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 sm:p-8 ${
        highlight
          ? "border-[#E3A73A]/30 shadow-lg shadow-[#16233B]/5 hover:shadow-xl hover:shadow-[#16233B]/10"
          : "border-gray-100 shadow-sm shadow-[#16233B]/[0.04] hover:border-[#16233B]/10 hover:shadow-lg hover:shadow-[#16233B]/[0.07]"
      }`}
      style={{ animationDelay: delay }}
    >
      {highlight && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#E3A73A] via-[#F26B5E]/80 to-[#E3A73A]/20"
        />
      )}

      <div className="mb-6 flex items-start gap-4">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-md transition-transform duration-300 group-hover:scale-105 ${
            highlight
              ? "bg-gradient-to-br from-[#E3A73A] to-[#F0BE5C] text-[#16233B] shadow-[#E3A73A]/30"
              : "bg-gradient-to-br from-[#16233B] to-[#2A3F66] text-white shadow-[#16233B]/20"
          }`}
        >
          <Icon className="h-5 w-5" />
        </span>

        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B9801A]">
            Section {index}
          </p>
          <h2
            id={headingId}
            className="mt-0.5 text-lg font-bold text-[#16233B] sm:text-xl"
          >
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-sm leading-relaxed text-[#6B7280]">
              {description}
            </p>
          )}
        </div>
      </div>

      {children}
    </section>
  );
};

type FieldShellProps = {
  id: string;
  label: string;
  icon: ComponentType<IconProps>;
  error?: string;
  helper?: string;
  valid?: boolean;
  prefix?: ReactNode;
  className?: string;
  children: ReactNode;
};

const FieldShell = ({
  id,
  label,
  icon: Icon,
  error,
  helper,
  valid,
  prefix,
  className,
  children,
}: FieldShellProps) => (
  <div className={className}>
    <label htmlFor={id} className={labelClass}>
      {label}
    </label>

    <div className="group relative">
      <Icon
        className={`${leftIconClass} ${
          error
            ? "text-[#F26B5E]"
            : "text-[#6B7280] group-focus-within:text-[#B9801A]"
        }`}
      />
      {prefix}
      {children}
      {valid && <ValidTick />}
    </div>

    {error ? (
      <FieldError id={`${id}-error`} message={error} />
    ) : (
      helper && (
        <p id={`${id}-help`} className={helperClass}>
          {helper}
        </p>
      )
    )}
  </div>
);

type UploadCardProps = {
  title: string;
  required: boolean;
  children: ReactNode;
};

const UploadCard = ({ title, required, children }: UploadCardProps) => (
  <div className="flex min-w-0 flex-col gap-3">
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm font-semibold text-[#16233B]">{title}</p>
      <span
        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
          required
            ? "bg-[#F26B5E]/10 text-[#B9473B]"
            : "bg-gray-100 text-gray-500"
        }`}
      >
        {required ? "Required" : "Optional"}
      </span>
    </div>
    {children}
  </div>
);

const SubsectionHeading = ({
  letter,
  title,
  description,
}: {
  letter: string;
  title: string;
  description: string;
}) => (
  <div className="mb-4">
    <h3 className="text-sm font-bold text-[#16233B]">
      <span className="mr-2 text-[#B9801A]">{letter}.</span>
      {title}
    </h3>
    <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">{description}</p>
  </div>
);

/* ---------- Reusable file upload (avatar + document variants) ---------- */
type FileUploadFieldProps = {
  id: string;
  label: string;
  file: File | null;
  accept: string;
  formats: string;
  emptyTitle: string;
  error?: string;
  variant?: "avatar" | "document";
  disabled?: boolean;
  onChange: (file: File | null) => void;
  onBlur: () => void;
};

const FileUploadField = ({
  id,
  label,
  file,
  accept,
  formats,
  emptyTitle,
  error,
  variant = "document",
  disabled = false,
  onChange,
  onBlur,
}: FileUploadFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const previewUrl = useObjectPreview(file);

  const isAvatar = variant === "avatar";
  const hasError = Boolean(error);
  const isPdf = file?.type === "application/pdf";
  const contentKey = file
    ? `${file.name}-${file.size}-${file.lastModified}`
    : "empty";

  const openPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!disabled) onChange(event.target.files?.[0] ?? null);
  };

  const handleRemove = () => {
    if (disabled) return;
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);

    if (disabled) return;

    const dropped = event.dataTransfer.files?.[0];
    if (dropped) onChange(dropped);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    const relatedTarget = event.relatedTarget;

    if (
      !(relatedTarget instanceof Node) ||
      !event.currentTarget.contains(relatedTarget)
    ) {
      setDragActive(false);
    }
  };

  const zoneTone = disabled
    ? `${file ? "border-solid" : "border-dashed"} border-gray-200 bg-[#F7F4EE]/70 cursor-not-allowed`
    : hasError
      ? `${file ? "border-solid" : "border-dashed"} border-[#F26B5E]/50 bg-[#F26B5E]/5 hover:border-[#F26B5E]`
      : dragActive
        ? "border-dashed border-[#E3A73A] bg-[#E3A73A]/10 scale-[1.01] shadow-lg shadow-[#E3A73A]/15"
        : file
          ? "border-solid border-[#16233B]/10 bg-white shadow-sm shadow-[#16233B]/5 hover:border-[#16233B]/25"
          : "border-dashed border-[#16233B]/20 bg-gradient-to-br from-[#F7F4EE] to-white hover:border-[#E3A73A] hover:bg-[#FFFBF2]";

  const actions = (
    <div className="relative z-20 flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={openPicker}
        disabled={disabled}
        className={buttonSecondary}
      >
        <RefreshIcon className="h-3.5 w-3.5" />
        {isAvatar ? "Change photo" : "Replace"}
      </button>
      <button
        type="button"
        onClick={handleRemove}
        disabled={disabled}
        aria-label={`Remove ${label}`}
        className={buttonDanger}
      >
        <TrashIcon className="h-3.5 w-3.5" />
        Remove
      </button>
    </div>
  );

  const avatarContent = (
    <div
      key={contentKey}
      className="gs-fade-in flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left"
    >
      <div className="relative shrink-0">
        {previewUrl && !hasError ? (
          <img
            src={previewUrl}
            alt="Selected profile preview"
            className="gs-preview h-28 w-28 rounded-full border-4 border-white object-cover shadow-lg shadow-[#16233B]/15 ring-1 ring-[#E3A73A]/50"
          />
        ) : (
          <span
            className={`flex h-28 w-28 items-center justify-center rounded-full border-2 border-dashed bg-white transition-all duration-300 group-hover:scale-105 ${
              hasError
                ? "border-[#F26B5E]/50 text-[#F26B5E]"
                : "border-[#16233B]/20 text-[#16233B]/50 group-hover:border-[#E3A73A] group-hover:text-[#B9801A]"
            }`}
          >
            <CameraIcon className="h-9 w-9" />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-base font-semibold text-[#16233B]">
          {file
            ? hasError
              ? "Photo needs attention"
              : "Photo selected"
            : emptyTitle}
        </p>
        <p className="mt-1 text-sm text-[#6B7280]">
          {file ? (
            <span className="block truncate" title={file.name}>
              {file.name} · {formatFileSize(file.size)}
            </span>
          ) : (
            "Use a clear, front-facing photo so customers can recognize you."
          )}
        </p>
        <p id={`${id}-help`} className="mt-1 text-xs text-gray-400">
          {formats}
        </p>
        <div className="mt-4 flex justify-center sm:justify-start">
          {file ? (
            actions
          ) : (
            <span className={buttonSecondary}>
              <UploadIcon className="h-3.5 w-3.5" />
              Browse Files
            </span>
          )}
        </div>
      </div>
    </div>
  );

  const documentContent = (
    <div key={contentKey} className="gs-fade-in flex flex-1 flex-col gap-4">
      {file ? (
        <>
          <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#F7F4EE] to-[#EFE9DD]">
            {previewUrl && !hasError ? (
              <img
                src={previewUrl}
                alt={`Preview of ${file.name}`}
                className="gs-preview h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-[#16233B]/70">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#16233B] shadow-sm">
                  {isPdf ? (
                    <FileTextIcon className="h-7 w-7" />
                  ) : (
                    <ImageIcon className="h-7 w-7" />
                  )}
                </span>
                <span className="text-[11px] font-bold tracking-wider">
                  {isPdf ? "PDF DOCUMENT" : "PREVIEW UNAVAILABLE"}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                hasError
                  ? "bg-[#F26B5E]/10 text-[#F26B5E]"
                  : "bg-[#E3A73A]/15 text-[#16233B]"
              }`}
            >
              {hasError ? (
                <AlertIcon className="h-5 w-5" />
              ) : (
                <CheckCircleIcon className="gs-check h-5 w-5" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p
                className="truncate text-sm font-semibold text-[#16233B]"
                title={file.name}
              >
                {file.name}
              </p>
              <p className="text-xs text-[#6B7280]">
                {formatFileSize(file.size)} ·{" "}
                {hasError ? "Needs attention" : "Ready to submit"}
              </p>
            </div>
          </div>

          <p id={`${id}-help`} className="text-xs text-gray-400">
            {formats}
          </p>
          {actions}
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E3A73A]/20 to-[#F26B5E]/10 text-[#16233B] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105">
            <UploadIcon className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#16233B]">{emptyTitle}</p>
            <p className="mt-1 text-xs text-[#6B7280]">
              Drag &amp; drop your file here, or
            </p>
            <p id={`${id}-help`} className="mt-1 text-xs text-gray-400">
              {formats}
            </p>
          </div>
          <span className={buttonSecondary}>
            <UploadIcon className="h-3.5 w-3.5" />
            Browse Files
          </span>
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="group relative">
        {/* Invisible native input covers the whole zone for click + keyboard access */}
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          disabled={disabled}
          aria-label={label}
          aria-invalid={hasError}
          aria-disabled={disabled}
          aria-describedby={
            hasError ? `${id}-help ${id}-error` : `${id}-help`
          }
          onChange={handleChange}
          onBlur={onBlur}
          className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />

        <div
          onDragOver={(event) => {
            event.preventDefault();
            if (disabled) {
              setDragActive(false);
              return;
            }
            setDragActive(true);
          }}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          aria-disabled={disabled}
          className={`rounded-2xl border-2 p-5 transition-all duration-300 peer-focus-visible:ring-4 ${
            hasError
              ? "peer-focus-visible:ring-[#F26B5E]/15"
              : "peer-focus-visible:border-[#16233B] peer-focus-visible:ring-[#16233B]/10"
          } ${zoneTone}`}
        >
          {isAvatar ? avatarContent : documentContent}
        </div>
      </div>

      {hasError && error && <FieldError id={`${id}-error`} message={error} />}
    </>
  );
};

/* ---------- Verification progress ---------- */
const VERIFICATION_STAGES: {
  label: string;
  hint: string;
  icon: ComponentType<IconProps>;
}[] = [
  {
    label: "Profile Submission",
    hint: "Complete your professional details",
    icon: FileTextIcon,
  },
  {
    label: "Admin Verification",
    hint: "Documents reviewed by our team",
    icon: ShieldCheckIcon,
  },
  {
    label: "Account Activation",
    hint: "Go live after approval",
    icon: UserCheckIcon,
  },
];

const VerificationProgress = ({
  verificationStatus,
}: {
  verificationStatus: string;
}) => {
  const isApproved = verificationStatus === "approved";
  const isPending = verificationStatus === "pending";
  const isRejected = verificationStatus === "rejected";
  const currentIndex = isApproved
    ? VERIFICATION_STAGES.length
    : isPending || isRejected
      ? 1
      : 0;

  return (
    <ol
      aria-label="Verification progress"
      className="flex flex-col sm:flex-row"
    >
      {VERIFICATION_STAGES.map((stage, index) => {
        const isLast = index === VERIFICATION_STAGES.length - 1;
        const isComplete = isApproved || index < currentIndex;
        const isRejectedStep = isRejected && index === 1;
        const isCurrent =
          !isApproved && index === currentIndex && !isRejectedStep;
        const connectorComplete = isApproved || index < currentIndex;
        const StageIcon = stage.icon;

        const stageHint = isRejectedStep
          ? "Changes requested — update your profile and resubmit."
          : stage.hint;

        const stageLabel = isComplete
          ? "Complete"
          : isRejectedStep
            ? "Action needed"
            : isCurrent
              ? isPending
                ? "In review"
                : "Active"
              : "Upcoming";

        const badgeTone = isComplete
          ? "bg-[#E3A73A]/15 text-[#8C6218]"
          : isRejectedStep
            ? "bg-[#F26B5E]/10 text-[#B9473B]"
            : isCurrent
              ? "bg-[#16233B]/[0.07] text-[#16233B]"
              : "bg-gray-100 text-gray-400";

        const iconTone = isComplete
          ? "bg-[#E3A73A] text-[#16233B] shadow-md shadow-[#E3A73A]/20"
          : isRejectedStep
            ? "bg-[#F26B5E] text-white ring-4 ring-[#F26B5E]/10"
            : isCurrent
              ? "bg-[#16233B] text-white shadow-md shadow-[#16233B]/20 ring-4 ring-[#E3A73A]/20"
              : "border-2 border-gray-200 bg-white text-gray-400";

        return (
          <li
            key={stage.label}
            aria-current={isCurrent || isRejectedStep ? "step" : undefined}
            className="relative flex flex-1 gap-4 pb-6 last:pb-0 sm:flex-col sm:items-center sm:pb-0 sm:text-center"
          >
            {!isLast && (
              <span
                aria-hidden="true"
                className={`absolute bottom-0 left-5 top-10 w-px sm:bottom-auto sm:left-[calc(50%_+_24px)] sm:right-[calc(-50%_+_24px)] sm:top-5 sm:h-px sm:w-auto ${
                  connectorComplete ? "bg-[#E3A73A]" : "bg-gray-200"
                }`}
              />
            )}

            <span
              className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${iconTone}`}
            >
              {isComplete ? (
                <CheckIcon className="h-[18px] w-[18px]" />
              ) : isRejectedStep ? (
                <AlertIcon className="h-[18px] w-[18px]" />
              ) : (
                <StageIcon className="h-[18px] w-[18px]" />
              )}
            </span>

            <div className="min-w-0 pt-0.5 sm:mt-3 sm:pt-0">
              <p
                className={`text-sm font-semibold ${
                  isComplete || isCurrent || isRejectedStep
                    ? "text-[#16233B]"
                    : "text-gray-400"
                }`}
              >
                {stage.label}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#6B7280]">
                {stageHint}
              </p>
              <span
                className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${badgeTone}`}
              >
                {stageLabel}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
};

/* ---------- Page ---------- */
export const ProviderProfileForm = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [email, setEmail] = useState("");
  const [dob, setDob] = useState("");
  const [service, setService] = useState("plumber");
  const [experience, setExperience] = useState("");
  const [price, setPrice] = useState("");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [documents, setDocuments] = useState<DocumentFiles>(EMPTY_DOCUMENTS);
  const [agreed, setAgreed] = useState(false);

  const [touched, setTouched] = useState<
    Partial<Record<FieldName, boolean>>
  >({});
  const [submitted, setSubmitted] = useState(false);
  const [submittedForReview, setSubmittedForReview] = useState(false);

  const {
    data: statusResponse,
    isLoading: isStatusLoading,
    refetch: refetchProviderStatus,
  } = useQuery({
    queryKey: ["provider-profile-status"],
    queryFn: getProviderProfile,
    refetchInterval: 5000,
    retry: 1,
  });

  const { verificationStatus, rejectionReason } =
    readProviderStatus(statusResponse);

  useEffect(() => {
    if (verificationStatus !== "approved") return;

    const redirectTimer = window.setTimeout(() => {
      navigate("/professional/dashboard", { replace: true });
    }, 1100);

    return () => window.clearTimeout(redirectTimer);
  }, [verificationStatus, navigate]);

  const { mutate, isPending, isError, error } = useMutation({
    mutationFn: (formData: FormData) => {
      if (verificationStatus === "rejected") {
        return updateProviderProfile(formData);
      }

      return createProviderProfile(formData);
    },

    onSuccess: async () => {
      setSubmittedForReview(true);
      setSubmitted(false);
      setTouched({});
      setAgreed(false);

      await refetchProviderStatus();
    },
  });

  const handleLogout = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("user");
  queryClient.clear();
  navigate("/login", { replace: true });
};

  const showPendingNotice =
    verificationStatus === "pending" ||
    (submittedForReview &&
      verificationStatus !== "rejected" &&
      verificationStatus !== "approved");

  const displayVerificationStatus = showPendingNotice
    ? "pending"
    : verificationStatus;

  const isFormDisabled =
    isStatusLoading ||
    isPending ||
    showPendingNotice ||
    verificationStatus === "pending" ||
    verificationStatus === "approved";

  const heroStatusLabel = isStatusLoading
    ? "Checking status"
    : displayVerificationStatus === "pending"
      ? "In review"
      : displayVerificationStatus === "rejected"
        ? "Changes requested"
        : displayVerificationStatus === "approved"
          ? "Approved"
          : "Not submitted";

  const heroStatusTone =
    displayVerificationStatus === "rejected"
      ? "border-[#F26B5E]/35 bg-[#F26B5E]/10 text-[#B9473B]"
      : displayVerificationStatus === "pending" ||
          displayVerificationStatus === "approved"
        ? "border-[#E3A73A]/35 bg-[#E3A73A]/10 text-[#8C6218]"
        : "border-[#16233B]/15 bg-[#16233B]/5 text-[#16233B]";

  const heroStatusDot =
    displayVerificationStatus === "rejected"
      ? "bg-[#F26B5E]"
      : displayVerificationStatus === "pending" ||
          displayVerificationStatus === "approved"
        ? "bg-[#E3A73A]"
        : "bg-[#16233B]/50";

  const errors: FormErrors = {
    email: validateEmail(email),
    dob: validateDob(dob),
    service: validateService(service),
    experience: validateExperience(experience),
    price: validatePrice(price),
    profileImage: validateImage(profileImage),
    citizenshipFront: validateCitizenshipSide(
      documents.citizenshipFront,
      "front"
    ),
    citizenshipBack: validateCitizenshipSide(
      documents.citizenshipBack,
      "back"
    ),
    professionalCertificate: validateCertificate(
      documents.professionalCertificate
    ),
    agreement: validateAgreement(agreed),
  };

  const touch = (field: FieldName) =>
    setTouched((previous) => ({ ...previous, [field]: true }));

  const setDocument = (field: DocumentField, file: File | null) => {
    setDocuments((previous) => ({ ...previous, [field]: file }));
    touch(field);
  };

  const shown = (field: FieldName) =>
    touched[field] || submitted ? errors[field] : undefined;

  const isValidShown = (field: FieldName, hasValue: boolean) =>
    (touched[field] || submitted) && hasValue && !errors[field];

  const describedBy = (field: FieldName, hasHelper = false) => {
    const ids: string[] = [];

    if (hasHelper && !shown(field)) ids.push(`${field}-help`);
    if (shown(field)) ids.push(`${field}-error`);

    return ids.length ? ids.join(" ") : undefined;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isFormDisabled) return;

    setSubmitted(true);

    const firstInvalid = FIELD_ORDER.find((field) => errors[field]);

    if (firstInvalid) {
      const element = document.getElementById(firstInvalid);
      element?.scrollIntoView({ behavior: "smooth", block: "center" });
      element?.focus({ preventScroll: true });
      return;
    }

    const formData = new FormData();

    formData.append("email", email.trim());
    formData.append("dob", dob);
    formData.append("service", service);
    formData.append("experience", experience);
    formData.append("price", price);

    if (profileImage) {
      formData.append("profileImage", profileImage);
    }

    if (SEND_VERIFICATION_DOCUMENTS) {
      if (documents.citizenshipFront) {
        formData.append("citizenshipFront", documents.citizenshipFront);
      }
      if (documents.citizenshipBack) {
        formData.append("citizenshipBack", documents.citizenshipBack);
      }
      if (documents.professionalCertificate) {
        formData.append(
          "professionalCertificate",
          documents.professionalCertificate
        );
      }
    }

    mutate(formData);
  };

  const emailError = shown("email");
  const dobError = shown("dob");
  const serviceError = shown("service");
  const experienceError = shown("experience");
  const priceError = shown("price");
  const imageError = shown("profileImage");
  const frontError = shown("citizenshipFront");
  const backError = shown("citizenshipBack");
  const certificateError = shown("professionalCertificate");
  const agreementError = shown("agreement");

  const maxDob = getMaxDob();
  const minDob = getMinDob();

  const apiMessage = getApiErrorMessage(error);

  return (
    <div className="gs-root relative min-h-screen overflow-hidden bg-[radial-gradient(at_top_left,rgba(227,167,58,0.14),transparent_45%),radial-gradient(at_bottom_right,rgba(242,107,94,0.09),transparent_50%),#F7F4EE] px-4 py-7 sm:py-10 lg:py-12">
      <style>{pageStyles}</style>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#E3A73A]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-20 h-72 w-72 rounded-full bg-[#F26B5E]/10 blur-3xl"
      />

      <main className="relative mx-auto w-full max-w-5xl space-y-6">
        {/* Outside the fieldset, so pending providers can still log out */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleLogout}
            disabled={isPending}
            className={`${buttonSecondary} hover:!border-[#F26B5E]/40 hover:!text-[#F26B5E]`}
          >
            <LogOutIcon className="h-4 w-4" />
            Log out
          </button>
        </div>

        <header className="gs-card relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#16233B] via-[#1B2B4A] to-[#22345A] p-5 text-white shadow-2xl shadow-[#16233B]/20 sm:p-8 lg:p-10">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#E3A73A] via-[#F26B5E] to-[#E3A73A]/30"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#E3A73A]/20 blur-3xl"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-[#F26B5E]/15 blur-3xl"
          />

          <div className="relative grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="gs-header flex flex-col justify-center">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E3A73A]/40 bg-[#E3A73A]/10 px-3 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#F3CB7A]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E3A73A]" />
                SEWAKHOJ PROFESSIONAL
              </span>

              <h1 className="mt-5 max-w-xl text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-tight">
                Build Your Professional Profile
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
                Share your experience, showcase your services, and complete a
                secure verification so customers can confidently choose you.
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-2 text-xs font-medium text-white/75">
                  <ShieldCheckIcon className="h-4 w-4 text-[#E3A73A]" />
                  Trusted verification
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-2 text-xs font-medium text-white/75">
                  <LockIcon className="h-4 w-4 text-[#E3A73A]" />
                  Private document review
                </span>
              </div>
            </div>

            <div className="gs-header relative rounded-2xl border border-white/60 bg-white p-5 text-[#16233B] shadow-xl shadow-black/10 sm:p-6">
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B9801A]">
                    Verification journey
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#16233B]">
                    Three steps to go live
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-semibold ${heroStatusTone}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${heroStatusDot} ${
                      displayVerificationStatus === "pending" ? "gs-pulse" : ""
                    }`}
                  />
                  {heroStatusLabel}
                </span>
              </div>

              <VerificationProgress
                verificationStatus={displayVerificationStatus}
              />

              <div className="mt-5 flex items-start gap-2.5 border-t border-gray-100 pt-4 text-xs leading-relaxed text-[#6B7280]">
                <LockIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#B9801A]" />
                Your verification documents are used only for identity and
                qualification review.
              </div>
            </div>
          </div>
        </header>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {verificationStatus === "approved" && (
            <div
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="gs-card overflow-hidden rounded-3xl border border-[#E3A73A]/30 bg-white shadow-lg shadow-[#16233B]/[0.06]"
            >
              <div className="flex items-start gap-4 p-5 sm:p-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E3A73A]/15 text-[#16233B]">
                  <CheckCircleIcon className="gs-check h-6 w-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B9801A]">
                    Verification complete
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-[#16233B]">
                    Your profile has been approved
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-[#6B7280]">
                    You’re all set. Taking you to your professional dashboard
                    now.
                  </p>
                  <div
                    aria-hidden="true"
                    className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#F7F4EE]"
                  >
                    <span className="gs-progress block h-full rounded-full bg-gradient-to-r from-[#E3A73A] to-[#F26B5E]" />
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="gs-spinner mt-1 h-4 w-4 shrink-0 rounded-full border-2 border-[#E3A73A]/30 border-t-[#16233B]"
                />
              </div>
            </div>
          )}

          {showPendingNotice && (
            <div
              role="status"
              aria-live="polite"
              className="gs-card overflow-hidden rounded-3xl border border-[#E3A73A]/30 bg-gradient-to-br from-white to-[#FFF9EC] shadow-lg shadow-[#16233B]/[0.06]"
            >
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:p-6">
                <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#E3A73A]/15 text-[#9A6B12]">
                  <span
                    aria-hidden="true"
                    className="gs-pulse absolute inset-0 rounded-2xl bg-[#E3A73A]/20"
                  />
                  <ClockIcon className="relative z-10 h-7 w-7" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#E3A73A]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#8C6218]">
                      <span className="gs-pulse h-1.5 w-1.5 rounded-full bg-[#E3A73A]" />
                      Pending review
                    </span>
                  </div>

                  <h2 className="mt-2 text-lg font-bold text-[#16233B] sm:text-xl">
                    Your Profile Is Under Review
                  </h2>

                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-gray-700">
                    Your professional profile has been submitted successfully.
                    Our administration team is reviewing your information and
                    verification documents.
                  </p>

                  <p className="mt-3 text-sm font-semibold text-[#8C6218]">
                    Status: Pending Approval
                  </p>

                  <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-gray-600">
                    <RefreshIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B9801A]" />
                    This page checks your verification status automatically
                    every 5 seconds. You’ll be redirected to your professional
                    dashboard once your profile is approved.
                  </p>
                </div>
              </div>
            </div>
          )}

          {verificationStatus === "rejected" && (
            <div
              role="alert"
              aria-live="assertive"
              className="gs-card overflow-hidden rounded-3xl border border-[#F26B5E]/30 bg-gradient-to-br from-white to-[#FFF5F3] shadow-lg shadow-[#16233B]/[0.06]"
            >
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:p-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F26B5E]/10 text-[#F26B5E]">
                  <AlertIcon className="h-6 w-6" />
                </span>

                <div className="min-w-0 flex-1">
                  <span className="inline-flex rounded-full bg-[#F26B5E]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#B9473B]">
                    Action required
                  </span>

                  <h2 className="mt-2 text-lg font-bold text-[#16233B] sm:text-xl">
                    Your Profile Was Rejected
                  </h2>

                  <p className="mt-2 text-sm leading-relaxed text-gray-700">
                    Your professional profile could not be approved. Review the
                    reason below, correct your information, and submit it again
                    for verification.
                  </p>

                  {rejectionReason && (
                    <div className="mt-4 rounded-2xl border border-[#F26B5E]/15 bg-white p-4 shadow-sm">
                      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B7280]">
                        Reason for rejection
                      </p>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#16233B]">
                        {rejectionReason}
                      </p>
                    </div>
                  )}

                  <p className="mt-3 text-sm font-medium text-[#16233B]">
                    Your form is available below so you can make the requested
                    corrections and resubmit.
                  </p>
                </div>
              </div>
            </div>
          )}

          {isError && (
            <div
              role="alert"
              className="gs-msg flex items-start gap-3 rounded-2xl border border-[#F26B5E]/25 bg-[#F26B5E]/[0.06] px-4 py-3.5"
            >
              <AlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#F26B5E]" />
              <p className="text-sm text-[#16233B]">
                {apiMessage ||
                  (verificationStatus === "rejected"
                    ? "Unable to resubmit your professional profile."
                    : "Unable to create your professional profile.")}
              </p>
            </div>
          )}

          <fieldset
            disabled={isFormDisabled}
            aria-label="Professional profile details"
            aria-busy={isPending || isStatusLoading}
            className={`m-0 block w-full min-w-0 space-y-6 border-0 p-0 ${
              isFormDisabled ? "opacity-80" : ""
            }`}
          >
            <FormSection
              index="01"
              title="Personal & Professional Information"
              description="These details set up your account and tell customers what you offer."
              icon={BriefcaseIcon}
              delay="0.15s"
            >
              <div className="grid gap-6 sm:grid-cols-2">
                <FieldShell
                  id="email"
                  label="Email Address"
                  icon={MailIcon}
                  error={emailError}
                  valid={isValidShown("email", email.trim() !== "")}
                  className="sm:col-span-2"
                >
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    onBlur={() => touch("email")}
                    placeholder="Enter your professional email"
                    required
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={describedBy("email")}
                    className={controlClass(Boolean(emailError))}
                  />
                </FieldShell>

                <FieldShell
                  id="dob"
                  label="Date of Birth"
                  icon={CalendarIcon}
                  error={dobError}
                  helper="You must be at least 18 years old to register as a professional."
                >
                  <input
                    id="dob"
                    type="date"
                    value={dob}
                    min={minDob}
                    max={maxDob}
                    onChange={(event) => setDob(event.target.value)}
                    onBlur={() => touch("dob")}
                    required
                    aria-invalid={Boolean(dobError)}
                    aria-describedby={describedBy("dob", true)}
                    className={controlClass(Boolean(dobError))}
                  />
                </FieldShell>

                <FieldShell
                  id="service"
                  label="Primary Service"
                  icon={WrenchIcon}
                  error={serviceError}
                  helper="Choose the service customers will book you for."
                >
                  <select
                    id="service"
                    value={service}
                    onChange={(event) => setService(event.target.value)}
                    onBlur={() => touch("service")}
                    aria-invalid={Boolean(serviceError)}
                    aria-describedby={describedBy("service", true)}
                    className={controlClass(
                      Boolean(serviceError),
                      "cursor-pointer appearance-none"
                    )}
                  >
                    <option value="plumber">Plumber</option>
                    <option value="electrician">Electrician</option>
                    <option value="cleaner">Cleaner</option>
                    <option value="painter">Painter</option>
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute right-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#6B7280] transition-colors duration-200 group-focus-within:text-[#B9801A]" />
                </FieldShell>

                <FieldShell
                  id="experience"
                  label="Years of Experience"
                  icon={BriefcaseIcon}
                  error={experienceError}
                  valid={isValidShown(
                    "experience",
                    experience.trim() !== ""
                  )}
                  helper="Tell customers how experienced you are."
                >
                  <input
                    id="experience"
                    type="number"
                    min="0"
                    value={experience}
                    onChange={(event) => setExperience(event.target.value)}
                    onBlur={() => touch("experience")}
                    placeholder="e.g. 5"
                    required
                    aria-invalid={Boolean(experienceError)}
                    aria-describedby={describedBy("experience", true)}
                    className={controlClass(
                      Boolean(experienceError),
                      "gs-no-spin"
                    )}
                  />
                </FieldShell>

                <FieldShell
                  id="price"
                  label="Starting Price (NPR)"
                  icon={WalletIcon}
                  error={priceError}
                  valid={isValidShown("price", price.trim() !== "")}
                  helper="Set your hourly service rate in Nepalese Rupees."
                  prefix={
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-11 top-1/2 -translate-y-1/2 rounded-md border border-[#16233B]/10 bg-[#F7F4EE] px-1.5 py-0.5 text-[11px] font-bold tracking-wide text-[#16233B]"
                    >
                      NPR
                    </span>
                  }
                >
                  <input
                    id="price"
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    onBlur={() => touch("price")}
                    placeholder="e.g. 1000"
                    required
                    aria-invalid={Boolean(priceError)}
                    aria-describedby={describedBy("price", true)}
                    className={controlClass(
                      Boolean(priceError),
                      "gs-no-spin !pl-[5.5rem] font-medium tabular-nums"
                    )}
                  />
                </FieldShell>
              </div>
            </FormSection>

            <FormSection
              index="02"
              title="Profile Photo"
              description="A clear photo helps customers recognize you before they book."
              icon={CameraIcon}
              delay="0.25s"
            >
              <FileUploadField
                id="profileImage"
                label="Profile photo"
                variant="avatar"
                file={profileImage}
                accept={IMAGE_ACCEPT}
                formats="PNG, JPG or JPEG • Max 5MB"
                emptyTitle="Upload your profile photo"
                error={imageError}
                disabled={isFormDisabled}
                onChange={(file) => {
                  setProfileImage(file);
                  touch("profileImage");
                }}
                onBlur={() => touch("profileImage")}
              />
            </FormSection>

            <FormSection
              index="03"
              title="Verify Your Professional Identity"
              description="Help us maintain a trusted community by submitting your identity and professional qualification documents."
              icon={ShieldCheckIcon}
              delay="0.35s"
              highlight
            >
              <div className="mb-8 flex items-start gap-3 rounded-2xl border border-[#E3A73A]/25 bg-gradient-to-r from-[#FFF8EA] to-[#F7F4EE] px-4 py-3.5">
                <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#B9801A]" />
                <p className="text-sm leading-relaxed text-[#16233B]">
                  Your professional account will remain pending until the
                  administration team reviews and approves your documents.
                </p>
              </div>

              <div className="space-y-10">
                <div>
                  <SubsectionHeading
                    letter="A"
                    title="Citizenship Document"
                    description="Upload clear, uncropped photos of both sides of your citizenship document."
                  />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <UploadCard title="Citizenship Front Side" required>
                      <FileUploadField
                        id="citizenshipFront"
                        label="Citizenship front side"
                        file={documents.citizenshipFront}
                        accept={IMAGE_ACCEPT}
                        formats="PNG or JPG • Max 5MB"
                        emptyTitle="Upload front side"
                        error={frontError}
                        disabled={isFormDisabled}
                        onChange={(file) =>
                          setDocument("citizenshipFront", file)
                        }
                        onBlur={() => touch("citizenshipFront")}
                      />
                    </UploadCard>

                    <UploadCard title="Citizenship Back Side" required>
                      <FileUploadField
                        id="citizenshipBack"
                        label="Citizenship back side"
                        file={documents.citizenshipBack}
                        accept={IMAGE_ACCEPT}
                        formats="PNG or JPG • Max 5MB"
                        emptyTitle="Upload back side"
                        error={backError}
                        disabled={isFormDisabled}
                        onChange={(file) =>
                          setDocument("citizenshipBack", file)
                        }
                        onBlur={() => touch("citizenshipBack")}
                      />
                    </UploadCard>
                  </div>
                </div>

                <div>
                  <SubsectionHeading
                    letter="B"
                    title="Professional / Work Certificate"
                    description="Upload a professional qualification, training, or work certificate."
                  />
                  <UploadCard title="Certificate" required={false}>
                    <FileUploadField
                      id="professionalCertificate"
                      label="Professional or work certificate"
                      file={documents.professionalCertificate}
                      accept={CERTIFICATE_ACCEPT}
                      formats="PNG, JPG or PDF • Max 5MB"
                      emptyTitle="Upload your certificate"
                      error={certificateError}
                      disabled={isFormDisabled}
                      onChange={(file) =>
                        setDocument("professionalCertificate", file)
                      }
                      onBlur={() => touch("professionalCertificate")}
                    />
                  </UploadCard>
                </div>

                <div>
                  <SubsectionHeading
                    letter="C"
                    title="Verification Agreement"
                    description="Please review and confirm before submitting."
                  />
                  <div
                    className={`rounded-2xl border p-5 transition-colors duration-300 sm:p-6 ${
                      agreed
                        ? "border-[#E3A73A]/40 bg-[#FFFBF2]"
                        : "border-[#16233B]/10 bg-[#F7F4EE]/60"
                    }`}
                  >
                    <label
                      htmlFor="agreement"
                      className="group flex cursor-pointer items-start gap-3"
                    >
                      <input
                        id="agreement"
                        type="checkbox"
                        checked={agreed}
                        onChange={(event) => {
                          setAgreed(event.target.checked);
                          touch("agreement");
                        }}
                        onBlur={() => touch("agreement")}
                        aria-invalid={Boolean(agreementError)}
                        aria-describedby={
                          agreementError ? "agreement-error" : undefined
                        }
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all duration-200 peer-focus-visible:ring-4 peer-focus-visible:ring-[#16233B]/15 ${
                          agreed
                            ? "border-[#16233B] bg-[#16233B] text-white"
                            : agreementError
                              ? "border-[#F26B5E] bg-white"
                              : "border-gray-300 bg-white group-hover:border-[#16233B]/50"
                        }`}
                      >
                        {agreed && (
                          <CheckIcon className="gs-check h-3.5 w-3.5" />
                        )}
                      </span>
                      <span className="text-sm leading-relaxed text-[#16233B]">
                        I confirm that the citizenship and professional
                        documents I submit are genuine and belong to me.
                        <span className="ml-1 text-[#F26B5E]">*</span>
                      </span>
                    </label>

                    {agreementError && (
                      <FieldError
                        id="agreement-error"
                        message={agreementError}
                      />
                    )}

                    <div className="mt-4 flex items-start gap-3 rounded-xl bg-white p-4 text-xs leading-relaxed text-[#6B7280] ring-1 ring-[#16233B]/5">
                      <LockIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#16233B]" />
                      <p>
                        <span className="font-semibold text-[#16233B]">
                          Privacy notice:{" "}
                        </span>
                        Your documents are used only for identity and
                        qualification verification by the SewaKhoj
                        administration team.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </FormSection>

            <div className="gs-step pt-2" style={{ animationDelay: "0.45s" }}>
              <button
                type="submit"
                disabled={isFormDisabled}
                aria-busy={isPending}
                className="relative flex h-14 w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-[#16233B] px-6 text-base font-semibold text-white shadow-lg shadow-[#16233B]/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#F26B5E] hover:shadow-xl hover:shadow-[#F26B5E]/25 active:translate-y-0 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#16233B]/25 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:bg-[#16233B] disabled:hover:shadow-lg disabled:hover:shadow-[#16233B]/20 disabled:active:scale-100 before:pointer-events-none before:absolute before:inset-y-0 before:-left-1/2 before:w-1/3 before:-skew-x-12 before:bg-white/20 before:content-[''] before:transition-[left] before:duration-700 hover:before:left-full disabled:before:hidden"
              >
                {isPending ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="gs-spinner h-4 w-4 rounded-full border-2 border-white/30 border-t-white"
                    />
                    Submitting Profile...
                  </>
                ) : showPendingNotice ? (
                  "Profile Submitted — Awaiting Approval"
                ) : verificationStatus === "rejected" ? (
                  "Resubmit Profile for Verification →"
                ) : verificationStatus === "approved" ? (
                  "Profile Approved — Redirecting..."
                ) : (
                  "Submit Profile for Verification →"
                )}
              </button>

              <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs leading-relaxed text-[#6B7280]">
                <ShieldCheckIcon className="h-4 w-4 shrink-0 text-[#E3A73A]" />
                Your documents are used only for verification. Your
                professional information helps customers find the right service
                provider.
              </p>
            </div>
          </fieldset>
        </form>
      </main>
    </div>
  );
};