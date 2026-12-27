import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CalendarCheck,
  ChevronDown,
  LogOut,
  RefreshCw,
  Star,
  UserCheck,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";


import { getAdminDashboard } from "../../api/admin.api";
import { getProviders } from "../../api/providerAdmin.api";


// ==========================================
// TYPES & CONSTANTS
// ==========================================


interface DashboardData {
  totalUsers: number;
  totalProviders: number;
  totalBookings: number;
  totalReviews: number;
}


type DashboardMetricKey = keyof DashboardData;


const EMPTY_DATA: DashboardData = {
  totalUsers: 0,
  totalProviders: 0,
  totalBookings: 0,
  totalReviews: 0,
};


const DASHBOARD_METRICS: {
  key: DashboardMetricKey;
  title: string;
  Icon: LucideIcon;
  accent: string;
  gradientStart: string;
}[] = [
  {
    key: "totalUsers",
    title: "Total Users",
    Icon: Users,
    accent: "#365D99",
    gradientStart: "#A4B8DB",
  },
  {
    key: "totalProviders",
    title: "Service Providers",
    Icon: UserCheck,
    accent: "#C78C1F",
    gradientStart: "#F0CA75",
  },
  {
    key: "totalBookings",
    title: "Total Bookings",
    Icon: CalendarCheck,
    accent: "#DD685B",
    gradientStart: "#F2A69D",
  },
  {
    key: "totalReviews",
    title: "Total Reviews",
    Icon: Star,
    accent: "#7865A8",
    gradientStart: "#B9AADB",
  },
];


const PROVIDERS_ROUTE = "/admin/providers";


const QUICK_ACTIONS: {
  title: string;
  description: string;
  to: string;
  Icon: LucideIcon;
  accent: string;
}[] = [
  {
    title: "View Users",
    description: "View registered customers.",
    to: "/admin/users",
    Icon: Users,
    accent: "#365D99",
  },
  {
    title: "View Providers",
    description: "View service providers.",
    to: PROVIDERS_ROUTE,
    Icon: UserCheck,
    accent: "#C78C1F",
  },
  {
    title: "View Bookings",
    description: "Monitor customer service bookings.",
    to: "/admin/bookings",
    Icon: CalendarCheck,
    accent: "#DD685B",
  },
  {
    title: "View Reviews",
    description: "Monitor customer reviews.",
    to: "/admin/reviews",
    Icon: Star,
    accent: "#7865A8",
  },
];


const AUTH_STORAGE_KEYS = [
  "access_token",
  "accessToken",
  "token",
  "refresh_token",
  "user",
];


const LOGIN_ROUTE = "/login";
const LOGOUT_REDIRECT_DELAY_MS = 1200;
const EXIT_ANIMATION_MS = 160;
const PENDING_POLL_MS = 30000;
const NOTICE_DURATION_MS = 6000;


const CHART_HEIGHT = 306;
const CHART_PLOT_TOP = 36;
const CHART_PLOT_BOTTOM = 64;
const CHART_PLOT_HEIGHT =
  CHART_HEIGHT - CHART_PLOT_TOP - CHART_PLOT_BOTTOM;


const DASHBOARD_CSS = `
.sk-dashboard-bg {
  background:
    radial-gradient(ellipse at 5% 0%, rgba(227, 167, 58, 0.12), transparent 38rem),
    radial-gradient(ellipse at 100% 12%, rgba(77, 102, 153, 0.10), transparent 34rem),
    #F5F7FB;
}
.sk-shimmer {
  background: #EEF1F6;
  border-radius: 0.6rem;
}
@media (prefers-reduced-motion: no-preference) {
  .sk-fade-up {
    animation: sk-fade-up 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  .sk-pop-in {
    animation: sk-pop-in 0.2s cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  .sk-pop-out {
    animation: sk-pop-out 0.15s ease-in both;
  }
  .sk-overlay-in {
    animation: sk-overlay-in 0.18s ease-out both;
  }
  .sk-overlay-out {
    animation: sk-overlay-out 0.15s ease-in both;
  }
  .sk-bar-grow {
    transform-origin: bottom;
    animation: sk-bar-grow 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  .sk-shimmer {
    background: linear-gradient(90deg, #EEF1F6 25%, #F8FAFC 50%, #EEF1F6 75%);
    background-size: 200% 100%;
    animation: sk-shimmer 1.4s linear infinite;
  }
}
@keyframes sk-fade-up {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: none; }
}
@keyframes sk-pop-in {
  from { opacity: 0; transform: translateY(-6px) scale(0.97); }
  to { opacity: 1; transform: none; }
}
@keyframes sk-pop-out {
  from { opacity: 1; transform: none; }
  to { opacity: 0; transform: translateY(-6px) scale(0.97); }
}
@keyframes sk-overlay-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes sk-overlay-out {
  from { opacity: 1; }
  to { opacity: 0; }
}
@keyframes sk-bar-grow {
  from { transform: scaleY(0); }
  to { transform: scaleY(1); }
}
@keyframes sk-shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
`;


// ==========================================
// DATA HELPERS
// ==========================================


const toNumber = (value: unknown): number => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};


const normalizeDashboard = (raw: unknown): DashboardData => {
  const record =
    raw && typeof raw === "object"
      ? (raw as Record<string, unknown>)
      : {};


  return {
    totalUsers: toNumber(record.totalUsers),
    totalProviders: toNumber(record.totalProviders),
    totalBookings: toNumber(record.totalBookings),
    totalReviews: toNumber(record.totalReviews),
  };
};


// Returns the ids of providers waiting for verification.
const getPendingIds = (response: unknown): string[] => {
  const list = Array.isArray(response)
    ? response
    : (response as { data?: unknown } | null | undefined)?.data;


  if (!Array.isArray(list)) {
    throw new Error("Unexpected provider list response.");
  }


  return (
    list as {
      _id?: string;
      status?: string;
      verificationStatus?: string;
    }[]
  )
    .filter(
      (provider) =>
        (provider.verificationStatus ?? provider.status) === "pending"
    )
    .map((provider) => String(provider._id));
};


const clearClientSession = () => {
  AUTH_STORAGE_KEYS.forEach((key) => {
    try {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    } catch {
      // Storage may be blocked by the browser.
    }
  });


  try {
    localStorage.clear();
  } catch {
    // Storage may be blocked by the browser.
  }


  try {
    sessionStorage.clear();
  } catch {
    // Storage may be blocked by the browser.
  }


  document.cookie.split(";").forEach((cookie) => {
    const name = cookie.split("=")[0]?.trim();


    if (name) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    }
  });
};


// ==========================================
// HOOKS
// ==========================================


const usePendingProviders = () => {
  const [count, setCount] = useState(0);
  const [notice, setNotice] = useState("");
  const knownIds = useRef<Set<string> | null>(null);


  const refresh = useCallback(async () => {
    try {
      const response: unknown = await getProviders();
      const ids = getPendingIds(response);
      const known = knownIds.current;


      // Only announce requests that arrive after the first check.
      if (known) {
        const added = ids.filter((id) => !known.has(id)).length;


        if (added > 0) {
          setNotice(
            added === 1
              ? "New provider verification request"
              : `${added} new provider verification requests`
          );
        }
      }


      knownIds.current = new Set(ids);
      setCount(ids.length);
    } catch (err) {
      // Keep the last known count and try again on the next check.
      console.error("Failed to check pending providers:", err);
    }
  }, []);


  useEffect(() => {
    refresh();


    const interval = window.setInterval(refresh, PENDING_POLL_MS);
    window.addEventListener("focus", refresh);


    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, [refresh]);


  useEffect(() => {
    if (!notice) {
      return;
    }


    const timeout = window.setTimeout(
      () => setNotice(""),
      NOTICE_DURATION_MS
    );


    return () => window.clearTimeout(timeout);
  }, [notice]);


  return { count, notice, refresh };
};


const usePrefersReducedMotion = () => {
  const [reduce, setReduce] = useState(
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );


  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }


    const mediaQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const onChange = () => setReduce(mediaQuery.matches);


    mediaQuery.addEventListener("change", onChange);


    return () => mediaQuery.removeEventListener("change", onChange);
  }, []);


  return reduce;
};


const useCountUp = (target: number, enabled: boolean) => {
  const reduceMotion = usePrefersReducedMotion();
  const [value, setValue] = useState(0);


  useEffect(() => {
    if (!enabled) {
      return;
    }


    if (reduceMotion) {
      setValue(target);
      return;
    }


    const duration = 900;
    const start = performance.now();
    let frame = 0;


    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);


      setValue(Math.round(target * eased));


      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };


    frame = requestAnimationFrame(tick);


    return () => cancelAnimationFrame(frame);
  }, [target, enabled, reduceMotion]);


  return value;
};


const useDisclosure = (open: boolean) => {
  const reduceMotion = usePrefersReducedMotion();
  const [rendered, setRendered] = useState(open);


  useEffect(() => {
    if (open) {
      setRendered(true);
      return;
    }


    if (!rendered) {
      return;
    }


    const timeout = window.setTimeout(
      () => setRendered(false),
      reduceMotion ? 0 : EXIT_ANIMATION_MS
    );


    return () => window.clearTimeout(timeout);
  }, [open, rendered, reduceMotion]);


  return {
    visible: open || rendered,
    closing: !open && rendered,
  };
};


const useClickOutside = (
  ref: RefObject<HTMLElement | null>,
  onOutside: () => void,
  active: boolean
) => {
  useEffect(() => {
    if (!active) {
      return;
    }


    const handleMouseDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onOutside();
      }
    };


    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onOutside();
      }
    };


    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);


    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [ref, onOutside, active]);
};


// ==========================================
// SHARED COMPONENTS
// ==========================================


const Panel = ({
  title,
  subtitle,
  children,
  className = "",
  delay = 0,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  delay?: number;
}) => (
  <section
    className={`sk-fade-up min-w-0 rounded-3xl border border-white/80 bg-white/90 p-5 shadow-xl shadow-slate-900/5 ring-1 ring-slate-900/[0.03] backdrop-blur sm:p-7 ${className}`}
    style={{ animationDelay: `${delay}ms` }}
  >
    <header>
      <h2 className="text-lg font-bold tracking-tight text-[#16233B] sm:text-xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      )}
    </header>


    <div className="mt-6">{children}</div>
  </section>
);


// ==========================================
// HEADER
// ==========================================


const DashboardHeader = ({
  refreshing,
  onRefresh,
  onLogout,
}: {
  refreshing: boolean;
  onRefresh: () => void;
  onLogout: () => void;
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);


  const closeMenu = useCallback(() => setMenuOpen(false), []);


  useClickOutside(menuRef, closeMenu, menuOpen);


  const menu = useDisclosure(menuOpen);


  const now = new Date();
  const today = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });


  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";


  return (
    <header className="sk-fade-up mb-8 flex items-start justify-between gap-4">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold tracking-wide text-[#A87518]">
          {greeting}, Admin
        </p>


        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#16233B] sm:text-3xl">
          Dashboard Overview
        </h1>


        <p className="mt-1.5 text-sm text-slate-500">
          Monitor and manage your SewaKhoj platform.
        </p>


        <span className="mt-4 inline-flex max-w-full items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm">
          <CalendarCheck
            size={14}
            aria-hidden="true"
            className="shrink-0 text-[#C78C1F]"
          />
          <span>{today}</span>
        </span>
      </div>


      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          aria-label="Refresh dashboard"
          title="Refresh dashboard"
          className="group inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-[#16233B] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78C1F] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 motion-reduce:transform-none motion-reduce:transition-none sm:px-3.5"
        >
          <RefreshCw
            size={16}
            aria-hidden="true"
            className={
              refreshing
                ? "animate-spin motion-reduce:animate-none"
                : "transition-transform duration-500 group-hover:rotate-180 motion-reduce:transition-none"
            }
          />
          <span className="hidden sm:inline">Refresh</span>
        </button>


        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-2.5 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78C1F] active:scale-[0.98] motion-reduce:transform-none motion-reduce:transition-none"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#16233B] to-[#40577F] text-sm font-bold text-white shadow-inner">
              A
            </span>


            <span className="hidden text-sm font-semibold text-[#16233B] sm:inline">
              Admin
            </span>


            <ChevronDown
              size={14}
              aria-hidden="true"
              className={`text-slate-400 transition-transform duration-200 ${
                menuOpen ? "rotate-180" : ""
              }`}
            />
          </button>


          {menu.visible && (
            <div
              role="menu"
              className={`absolute right-0 z-30 mt-2 w-52 origin-top-right overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10 ${
                menu.closing ? "sk-pop-out" : "sk-pop-in"
              }`}
            >
              <div className="border-b border-slate-100 bg-slate-50/80 px-4 py-3">
                <p className="text-sm font-semibold text-[#16233B]">Admin</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Administrator
                </p>
              </div>


              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onLogout();
                }}
                className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-semibold text-[#D95E52] transition-colors hover:bg-rose-50 focus:outline-none focus-visible:bg-rose-50 motion-reduce:transition-none"
              >
                <LogOut size={16} aria-hidden="true" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};


// ==========================================
// TOTALS BAR CHART
// ==========================================


const ChartSkeleton = () => (
  <div
    role="status"
    aria-label="Loading platform totals"
    className="animate-pulse motion-reduce:animate-none"
  >
    <div className="mb-5 flex items-center justify-between gap-4">
      <div className="sk-shimmer h-4 w-36" />
      <div className="sk-shimmer h-7 w-24 rounded-full" />
    </div>


    <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 sm:gap-4">
      <div
        aria-hidden="true"
        className="flex flex-col justify-between text-right"
        style={{ height: `${CHART_HEIGHT}px` }}
      >
        {Array.from({ length: 5 }, (_, index) => (
          <span key={index} className="sk-shimmer ml-auto h-3 w-7" />
        ))}
      </div>


      <div
        aria-hidden="true"
        className="relative"
        style={{ height: `${CHART_HEIGHT}px` }}
      >
        <div
          className="absolute inset-x-0 flex flex-col justify-between"
          style={{
            top: `${CHART_PLOT_TOP}px`,
            bottom: `${CHART_PLOT_BOTTOM}px`,
          }}
        >
          {Array.from({ length: 5 }, (_, index) => (
            <span key={index} className="h-px w-full bg-slate-100" />
          ))}
        </div>


        <div
          className="absolute inset-x-0 flex items-end justify-around gap-2"
          style={{
            top: `${CHART_PLOT_TOP}px`,
            bottom: `${CHART_PLOT_BOTTOM}px`,
          }}
        >
          {DASHBOARD_METRICS.map((metric) => (
            <span
              key={metric.key}
              className="sk-shimmer h-[34%] w-[13%] max-w-[88px] rounded-t-xl"
            />
          ))}
        </div>


        <div className="absolute inset-x-0 bottom-0 flex h-12 items-end justify-around gap-2">
          {DASHBOARD_METRICS.map((metric) => (
            <span
              key={metric.key}
              className="sk-shimmer h-3 w-12 max-w-full"
            />
          ))}
        </div>
      </div>
    </div>
  </div>
);


const MetricTooltip = ({
  title,
  value,
  alignment,
  bottom,
}: {
  title: string;
  value: number;
  alignment: string;
  bottom: number;
}) => (
  <span
    aria-hidden="true"
    className={`pointer-events-none absolute z-30 w-max max-w-[10rem] -translate-y-1 rounded-xl border border-slate-700 bg-[#16233B] px-3 py-2 text-left text-white opacity-0 shadow-xl transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:transition-none ${alignment}`}
    style={{ bottom: `${bottom}px` }}
  >
    <span className="block truncate text-[11px] font-medium text-slate-300">
      {title}
    </span>
    <span className="mt-0.5 block text-xs font-semibold">
      {value.toLocaleString()} total
    </span>
  </span>
);


const TotalsBarChart = ({
  data,
  loading,
  delay,
}: {
  data: DashboardData;
  loading: boolean;
  delay: number;
}) => {
  const metrics = DASHBOARD_METRICS.map((metric) => ({
    ...metric,
    value: data[metric.key],
  }));


  const maximumValue = metrics.reduce(
    (maximum, metric) => Math.max(maximum, metric.value),
    0
  );


  const chartMaximum = Math.max(
    4,
    Math.ceil(maximumValue / 4) * 4
  );


  const ticks = Array.from(
    { length: 5 },
    (_, index) => chartMaximum - index * (chartMaximum / 4)
  );


  return (
    <Panel
      title="Platform Overview"
      subtitle="Compare current totals across your platform."
      delay={delay}
    >
      {loading ? (
        <ChartSkeleton />
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16233B]/[0.06] text-[#365D99]">
                <BarChart3 size={17} aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-slate-700">
                Current platform totals
              </span>
            </div>


            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
              <span
                className="h-2 w-2 rounded-full bg-[#C78C1F]"
                aria-hidden="true"
              />
              {metrics.length} metrics
            </span>
          </div>


          <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 sm:gap-4">
            <div
              aria-hidden="true"
              className="relative text-right text-[10px] font-medium tabular-nums text-slate-400"
              style={{ height: `${CHART_HEIGHT}px` }}
            >
              {ticks.map((tick, index) => {
                const top =
                  CHART_PLOT_TOP +
                  (index / 4) * CHART_PLOT_HEIGHT;


                return (
                  <span
                    key={`${index}-${tick}`}
                    className="absolute right-0 -translate-y-1/2"
                    style={{ top: `${top}px` }}
                  >
                    {Math.round(tick).toLocaleString()}
                  </span>
                );
              })}
            </div>


            <div
              className="relative"
              style={{ height: `${CHART_HEIGHT}px` }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
              >
                {ticks.map((tick, index) => {
                  const top =
                    CHART_PLOT_TOP +
                    (index / 4) * CHART_PLOT_HEIGHT;


                  return (
                    <span
                      key={`${index}-${tick}`}
                      className={`absolute inset-x-0 border-t ${
                        index === ticks.length - 1
                          ? "border-slate-300"
                          : "border-dashed border-slate-200/90"
                      }`}
                      style={{ top: `${top}px` }}
                    />
                  );
                })}
              </div>


              <div
                role="list"
                aria-label="Current platform totals bar chart"
                className="absolute inset-x-0 z-10 flex items-end gap-2 sm:gap-3"
                style={{
                  top: `${CHART_PLOT_TOP}px`,
                  bottom: `${CHART_PLOT_BOTTOM}px`,
                }}
              >
                {metrics.map((metric, index) => {
                  const barHeightPercent =
                    (metric.value / chartMaximum) * 100;
                  const barHeightPixels =
                    (barHeightPercent / 100) * CHART_PLOT_HEIGHT;


                  const tooltipBottom = Math.min(
                    barHeightPixels + 10,
                    CHART_PLOT_HEIGHT - 52
                  );


                  const tooltipAlignment =
                    index === 0
                      ? "left-0"
                      : index === metrics.length - 1
                        ? "right-0"
                        : "left-1/2 -translate-x-1/2";


                  return (
                    <div
                      key={metric.key}
                      role="listitem"
                      aria-label={`${metric.title}: ${metric.value.toLocaleString()}`}
                      title={`${metric.title}: ${metric.value.toLocaleString()}`}
                      className="group relative flex h-full min-w-0 flex-1 justify-center rounded-lg outline-none"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 whitespace-nowrap text-[11px] font-bold tabular-nums text-[#16233B] transition-colors group-hover:text-[#A87518] sm:text-xs motion-reduce:transition-none"
                        style={{
                          bottom: `${barHeightPixels + 5}px`,
                        }}
                      >
                        {metric.value.toLocaleString()}
                      </span>


                      <span
                        aria-hidden="true"
                        className="sk-bar-grow absolute inset-x-0 bottom-0 mx-auto w-[56%] max-w-[88px] rounded-t-[11px] shadow-sm transition-[filter,box-shadow] duration-200 group-hover:brightness-110 group-hover:shadow-md motion-reduce:transition-none"
                        style={{
                          height: `${barHeightPixels}px`,
                          backgroundImage: `linear-gradient(180deg, ${metric.gradientStart} 0%, ${metric.accent} 100%)`,
                          animationDelay: `${index * 70}ms`,
                        }}
                      />


                      <MetricTooltip
                        title={metric.title}
                        value={metric.value}
                        alignment={tooltipAlignment}
                        bottom={tooltipBottom}
                      />
                    </div>
                  );
                })}
              </div>


              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 flex h-12 items-end gap-2 sm:gap-3"
              >
                {metrics.map((metric) => (
                  <span
                    key={metric.key}
                    className="min-w-0 flex-1 px-0.5 text-center text-[10px] font-medium leading-tight text-slate-500 sm:text-xs sm:leading-4"
                  >
                    {metric.title}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </Panel>
  );
};


// ==========================================
// QUICK ACTIONS
// ==========================================


const QuickActions = ({
  onNavigate,
  pendingCount,
  delay,
}: {
  onNavigate: (to: string) => void;
  pendingCount: number;
  delay: number;
}) => (
  <Panel
    title="Quick Administration Actions"
    subtitle="Go directly to the main areas of the platform."
    delay={delay}
  >
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {QUICK_ACTIONS.map(
        ({ title, description, to, Icon, accent }, index) => {
          const hasPending = to === PROVIDERS_ROUTE && pendingCount > 0;


          return (
            <button
              key={to}
              type="button"
              onClick={() => onNavigate(to)}
              className={`sk-fade-up group relative flex min-h-[210px] flex-col items-start overflow-hidden rounded-2xl border bg-white p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78C1F] active:scale-[0.99] motion-reduce:transform-none motion-reduce:transition-none ${
                hasPending
                  ? "border-[#F26B5E]/60 ring-2 ring-[#F26B5E]/15"
                  : "border-slate-200/80 hover:border-slate-300"
              }`}
              style={{ animationDelay: `${delay + index * 60}ms` }}
            >
              {hasPending && (
                <span
                  aria-hidden="true"
                  className="absolute right-4 top-4 inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[#F26B5E] px-2 text-xs font-bold text-white shadow-md"
                >
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#F26B5E] opacity-30 motion-reduce:hidden" />
                  <span className="relative">
                    {pendingCount > 99 ? "99+" : pendingCount}
                  </span>
                </span>
              )}


              <span
                className="flex h-11 w-11 items-center justify-center rounded-xl shadow-inner transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none"
                style={{
                  backgroundColor: `${accent}16`,
                  color: accent,
                }}
              >
                <Icon size={20} aria-hidden="true" />
              </span>


              <h3 className="mt-4 font-semibold text-[#16233B]">{title}</h3>


              <p
                className={`mt-1 flex-1 text-sm leading-6 ${
                  hasPending
                    ? "font-semibold text-[#C23E31]"
                    : "text-slate-500"
                }`}
              >
                {hasPending
                  ? `${pendingCount} ${
                      pendingCount === 1 ? "provider" : "providers"
                    } waiting for verification.`
                  : description}
              </p>


              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#D95E52]">
                {hasPending ? "Review now" : "Open"}
                <ArrowRight
                  size={15}
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1.5 motion-reduce:transition-none"
                />
              </span>


              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transition-none"
                style={{ backgroundColor: accent }}
              />
            </button>
          );
        }
      )}
    </div>
  </Panel>
);


// ==========================================
// LOGOUT CONFIRMATION + TOAST
// ==========================================


const LogoutConfirmDialog = ({
  open,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) => {
  const { visible, closing } = useDisclosure(open);
  const cancelRef = useRef<HTMLButtonElement>(null);


  useEffect(() => {
    if (!open) {
      return;
    }


    cancelRef.current?.focus();


    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCancel();
      }
    };


    document.addEventListener("keydown", handleKeyDown);


    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onCancel]);


  if (!visible) {
    return null;
  }


  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#16233B]/45 px-4 backdrop-blur-sm ${
        closing ? "sk-overlay-out" : "sk-overlay-in"
      }`}
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-title"
        aria-describedby="logout-description"
        className={`w-full max-w-sm rounded-3xl border border-white/80 bg-white p-6 shadow-2xl shadow-slate-950/20 ${
          closing ? "sk-pop-out" : "sk-pop-in"
        }`}
        onClick={(event) => event.stopPropagation()}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-[#D95E52]">
          <LogOut size={21} aria-hidden="true" />
        </span>


        <h2
          id="logout-title"
          className="mt-5 text-lg font-bold tracking-tight text-[#16233B]"
        >
          Log out?
        </h2>


        <p
          id="logout-description"
          className="mt-2 text-sm leading-6 text-slate-500"
        >
          You will need to sign in again to access the admin dashboard.
        </p>


        <div className="mt-7 flex justify-end gap-3">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#16233B] transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78C1F] motion-reduce:transition-none"
          >
            Cancel
          </button>


          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-[#D95E52] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#C84D42] hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78C1F] focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:transform-none motion-reduce:transition-none"
          >
            Log out
          </button>
        </div>
      </div>
    </div>
  );
};


const Toast = ({ message }: { message: string }) => (
  <div
    role="status"
    aria-live="polite"
    className="sk-fade-up fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl bg-[#16233B] px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-slate-900/20 sm:bottom-6 sm:right-6"
  >
    <span
      className="h-2 w-2 rounded-full bg-emerald-400"
      aria-hidden="true"
    />
    {message}
  </div>
);


// ==========================================
// STAT CARDS
// ==========================================


const StatCard = ({
  title,
  value,
  Icon,
  accent,
  loading,
  delay,
}: {
  title: string;
  value: number;
  Icon: LucideIcon;
  accent: string;
  loading: boolean;
  delay: number;
}) => {
  const display = useCountUp(value, !loading);


  return (
    <article
      className="sk-fade-up group relative overflow-hidden rounded-3xl border border-white/80 bg-white p-5 shadow-lg shadow-slate-900/5 ring-1 ring-slate-900/[0.03] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10 motion-reduce:transform-none motion-reduce:transition-none sm:p-6"
      style={{
        animationDelay: `${delay}ms`,
        backgroundImage: `linear-gradient(145deg, #ffffff 58%, ${accent}12 100%)`,
      }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1"
        style={{
          backgroundImage: `linear-gradient(90deg, ${accent}, ${accent}70)`,
        }}
      />


      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-[0.06] blur-2xl transition-transform duration-500 group-hover:scale-125 motion-reduce:transition-none"
        style={{ backgroundColor: accent }}
      />


      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>


          {loading ? (
            <div
              className="sk-shimmer mt-4 h-10 w-28"
              aria-hidden="true"
            />
          ) : (
            <p className="mt-3 text-3xl font-bold tracking-tight text-[#16233B] sm:text-4xl">
              {display.toLocaleString()}
            </p>
          )}
        </div>


        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-inner transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
          style={{
            backgroundColor: `${accent}16`,
            color: accent,
          }}
        >
          <Icon size={22} aria-hidden="true" />
        </span>
      </div>
    </article>
  );
};


// ==========================================
// MAIN COMPONENT
// ==========================================


const AdminDashboard = () => {
  const navigate = useNavigate();


  const [data, setData] = useState<DashboardData>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [toast, setToast] = useState("");


  const {
    count: pendingCount,
    notice: pendingNotice,
    refresh: refreshPending,
  } = usePendingProviders();


  const inFlight = useRef(false);
  const logoutTimer = useRef<number | undefined>(undefined);


  useEffect(() => {
    return () => {
      if (logoutTimer.current !== undefined) {
        window.clearTimeout(logoutTimer.current);
      }
    };
  }, []);


  const loadDashboard = useCallback(async () => {
    if (inFlight.current) {
      return;
    }


    inFlight.current = true;


    try {
      setLoading(true);
      setError("");


      const response = await getAdminDashboard();


      if (response.status === true) {
        setData(normalizeDashboard(response.data));
      } else {
        setError(response.message || "Failed to load dashboard data.");
      }
    } catch (err: unknown) {
      const message = (
        err as
          | { response?: { data?: { message?: string } } }
          | null
          | undefined
      )?.response?.data?.message;


      setError(message || "Unable to connect to the admin API.");
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }, []);


  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);


  const handleRefresh = useCallback(() => {
    loadDashboard();
    refreshPending();
  }, [loadDashboard, refreshPending]);


  const performLogout = useCallback(() => {
    clearClientSession();
    setConfirmLogout(false);
    setToast("You have been logged out.");


    logoutTimer.current = window.setTimeout(() => {
      window.location.replace(LOGIN_ROUTE);
    }, LOGOUT_REDIRECT_DELAY_MS);
  }, []);


  const openLogoutConfirm = useCallback(() => {
    setConfirmLogout(true);
  }, []);


  const cancelLogout = useCallback(() => {
    setConfirmLogout(false);
  }, []);


  const goTo = useCallback(
    (to: string) => navigate(to),
    [navigate]
  );


  return (
    <main className="sk-dashboard-bg min-h-screen overflow-x-hidden px-4 py-7 sm:px-6 sm:py-10">
      <style>{DASHBOARD_CSS}</style>


      <div className="relative z-10 mx-auto max-w-7xl">
        <DashboardHeader
          refreshing={loading}
          onRefresh={handleRefresh}
          onLogout={openLogoutConfirm}
        />


        {error && (
          <div
            role="alert"
            className="sk-fade-up mb-6 flex flex-col gap-4 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                size={20}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-rose-500"
              />


              <div>
                <p className="text-sm font-semibold text-rose-800">
                  Unable to load dashboard
                </p>
                <p className="mt-0.5 text-sm text-rose-700">{error}</p>
              </div>
            </div>


            <button
              type="button"
              onClick={loadDashboard}
              disabled={loading}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#16233B] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#263B60] hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78C1F] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
            >
              <RefreshCw
                size={15}
                aria-hidden="true"
                className={
                  loading ? "animate-spin motion-reduce:animate-none" : ""
                }
              />
              Retry
            </button>
          </div>
        )}


        <section
          aria-label="Platform statistics"
          className="grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4"
        >
          {DASHBOARD_METRICS.map((metric, index) => (
            <StatCard
              key={metric.key}
              title={metric.title}
              value={data[metric.key]}
              Icon={metric.Icon}
              accent={metric.accent}
              loading={loading}
              delay={index * 75}
            />
          ))}
        </section>


        <div className="mt-6">
          <TotalsBarChart data={data} loading={loading} delay={180} />
        </div>


        <div className="mt-6">
          <QuickActions
            onNavigate={goTo}
            pendingCount={pendingCount}
            delay={260}
          />
        </div>
      </div>


      <LogoutConfirmDialog
        open={confirmLogout}
        onCancel={cancelLogout}
        onConfirm={performLogout}
      />


      {(toast || pendingNotice) && (
        <Toast message={toast || pendingNotice} />
      )}
    </main>
  );
};


export default AdminDashboard;