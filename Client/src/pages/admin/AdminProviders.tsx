import { useEffect, useState } from "react";
import { UserCheck } from "lucide-react";
import { getAdminProviders } from "../../api/admin.api";

interface Provider {
  _id: string;
  fullname: string;
  phone: string;
  role: string;
}

const STYLES = `
@keyframes ap-enter {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes ap-row-enter {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes ap-float {
  0%, 100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(0, -8px, 0);
  }
}

@keyframes ap-float-reverse {
  0%, 100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(0, 7px, 0);
  }
}

@keyframes ap-dash {
  to {
    stroke-dashoffset: -80;
  }
}

.ap-enter {
  animation: ap-enter 500ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.ap-row-enter {
  animation: ap-row-enter 400ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.ap-float {
  animation: ap-float 9s ease-in-out infinite;
}

.ap-float-reverse {
  animation: ap-float-reverse 11s ease-in-out infinite;
}

.ap-dash {
  animation: ap-dash 18s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .ap-enter,
  .ap-row-enter,
  .ap-float,
  .ap-float-reverse,
  .ap-dash {
    animation: none !important;
  }
}
`;

const ROLE_STYLES: Record<string, string> = {
  customer: "bg-[#16233B]/[0.06] text-[#16233B] ring-[#16233B]/15",
  provider: "bg-[#E3A73A]/15 text-[#7A5410] ring-[#E3A73A]/40",
  admin: "bg-[#F26B5E]/10 text-[#A93A30] ring-[#F26B5E]/30",
};

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.charAt(0) ?? "?";
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";

  return (first + last).toUpperCase();
};

const AdminProviders = () => {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProviders = async () => {
      try {
        const response = await getAdminProviders();

        if (response.status) {
          setProviders(response.data);
        }
      } catch (error) {
        console.error("Failed to load providers:", error);
      } finally {
        setLoading(false);
      }
    };

    loadProviders();
  }, []);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F7F4EE] px-4 py-9 sm:px-6 sm:py-12 lg:px-8">
      <style>{STYLES}</style>

      {/* Decorative background graphics */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
      >
        <svg
          className="ap-float absolute -right-24 -top-24 h-[390px] w-[490px]"
          viewBox="0 0 490 390"
          fill="none"
        >
          <circle
            cx="365"
            cy="105"
            r="126"
            stroke="#16233B"
            strokeOpacity="0.045"
          />
          <circle
            className="ap-dash"
            cx="365"
            cy="105"
            r="92"
            stroke="#E3A73A"
            strokeOpacity="0.18"
            strokeWidth="1.5"
            strokeDasharray="4 10"
          />
          <circle
            cx="365"
            cy="105"
            r="52"
            fill="#E3A73A"
            fillOpacity="0.045"
          />
          <path
            d="M246 187C286 144 326 224 376 177C405 151 428 151 454 165"
            stroke="#F26B5E"
            strokeOpacity="0.14"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle
            cx="244"
            cy="190"
            r="5"
            fill="#F26B5E"
            fillOpacity="0.28"
          />
          <circle
            cx="455"
            cy="165"
            r="5"
            fill="#E3A73A"
            fillOpacity="0.45"
          />
        </svg>

        <svg
          className="ap-float-reverse absolute -bottom-24 -left-24 h-80 w-80"
          viewBox="0 0 320 320"
          fill="none"
        >
          <circle
            cx="132"
            cy="184"
            r="105"
            fill="#16233B"
            fillOpacity="0.025"
          />
          <circle
            className="ap-dash"
            cx="132"
            cy="184"
            r="76"
            stroke="#F26B5E"
            strokeOpacity="0.12"
            strokeWidth="1.5"
            strokeDasharray="5 11"
          />
          <path
            d="M44 93C87 57 124 70 151 104"
            stroke="#E3A73A"
            strokeOpacity="0.2"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle
            cx="43"
            cy="94"
            r="5"
            fill="#E3A73A"
            fillOpacity="0.35"
          />
        </svg>

        <svg
          className="absolute bottom-16 right-8 hidden h-24 w-32 lg:block"
          viewBox="0 0 128 96"
          fill="none"
        >
          <defs>
            <pattern
              id="admin-providers-dot-grid"
              width="14"
              height="14"
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx="2"
                cy="2"
                r="1.2"
                fill="#16233B"
                fillOpacity="0.12"
              />
            </pattern>
          </defs>
          <rect
            width="128"
            height="96"
            fill="url(#admin-providers-dot-grid)"
          />
        </svg>
      </div>

      <div className="ap-enter relative z-10 mx-auto w-full max-w-5xl">
        <header className="mb-7 flex items-center gap-4 sm:mb-9">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#16233B] text-[#E3A73A] shadow-[0_8px_20px_rgba(22,35,59,0.14)] transition duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(22,35,59,0.2)] motion-reduce:transition-none">
            <UserCheck size={24} aria-hidden="true" />
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#16233B] sm:text-3xl">
              Service Providers
            </h1>
            <p className="mt-1.5 text-sm leading-6 text-[#16233B]/60 sm:text-base">
              Registered service providers.
            </p>
          </div>

          {/* Connected-providers illustration */}
          <div
            className="ml-auto hidden w-[220px] shrink-0 lg:block"
            aria-hidden="true"
          >
            <svg
              className="h-[88px] w-[220px]"
              viewBox="0 0 220 88"
              fill="none"
            >
              <path
                className="ap-dash"
                d="M43 56C68 56 74 30 93 27M127 27C151 30 158 55 177 56"
                stroke="#16233B"
                strokeOpacity="0.16"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="4 5"
              />

              <circle
                cx="110"
                cy="25"
                r="25"
                fill="#E3A73A"
                fillOpacity="0.09"
              />
              <circle cx="110" cy="25" r="19" fill="#16233B" />
              <circle cx="110" cy="20" r="4" fill="#E3A73A" />
              <path
                d="M103 32C104.5 27.8 107 26 110 26C113 26 115.5 27.8 117 32"
                stroke="#E3A73A"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <circle
                cx="122"
                cy="37"
                r="7"
                fill="#F7F4EE"
                stroke="#E3A73A"
                strokeWidth="1.5"
              />
              <path
                d="M118.8 37L121 39.2L125.3 34.8"
                stroke="#16233B"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <circle
                cx="28"
                cy="57"
                r="16"
                fill="#FFFFFF"
                stroke="#16233B"
                strokeOpacity="0.1"
              />
              <circle
                cx="28"
                cy="53"
                r="3.5"
                fill="#16233B"
                fillOpacity="0.55"
              />
              <path
                d="M22 64C23 59.5 25 58 28 58C31 58 33 59.5 34 64"
                stroke="#16233B"
                strokeOpacity="0.55"
                strokeWidth="1.5"
                strokeLinecap="round"
              />

              <circle
                cx="192"
                cy="57"
                r="16"
                fill="#F26B5E"
                fillOpacity="0.09"
                stroke="#F26B5E"
                strokeOpacity="0.22"
              />
              <circle
                cx="192"
                cy="53"
                r="3.5"
                fill="#F26B5E"
                fillOpacity="0.7"
              />
              <path
                d="M186 64C187 59.5 189 58 192 58C195 58 197 59.5 198 64"
                stroke="#F26B5E"
                strokeOpacity="0.7"
                strokeWidth="1.5"
                strokeLinecap="round"
              />

              <circle
                cx="164"
                cy="13"
                r="3"
                fill="#F26B5E"
                fillOpacity="0.55"
              />
              <circle
                cx="54"
                cy="17"
                r="3"
                fill="#E3A73A"
                fillOpacity="0.75"
              />
            </svg>
          </div>
        </header>

        <section className="overflow-hidden rounded-2xl border border-[#16233B]/[0.08] bg-white shadow-[0_12px_36px_rgba(22,35,59,0.06)] transition-shadow duration-300 hover:shadow-[0_16px_42px_rgba(22,35,59,0.08)] motion-reduce:transition-none">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#16233B]/[0.08] bg-[#16233B]/[0.025]">
                <tr className="text-xs font-semibold tracking-wide text-[#16233B]/60">
                  <th className="px-5 py-4 sm:w-[46%] sm:px-7 sm:py-[18px]">
                    Name
                  </th>
                  <th className="hidden px-7 py-[18px] sm:table-cell">
                    Phone
                  </th>
                  <th className="px-5 py-4 sm:px-7 sm:py-[18px]">Role</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#16233B]/[0.07]">
                {loading ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-6 py-16 text-center text-sm text-[#16233B]/55"
                    >
                      <span className="animate-pulse motion-reduce:animate-none">
                        Loading providers...
                      </span>
                    </td>
                  </tr>
                ) : providers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="ap-row-enter px-6 py-16 text-center text-sm text-[#16233B]/55"
                    >
                      No providers found.
                    </td>
                  </tr>
                ) : (
                  providers.map((provider, index) => (
                    <tr
                      key={provider._id}
                      className="ap-row-enter group transition-colors duration-200 hover:bg-[#F7F4EE]/60 motion-reduce:transition-none"
                      style={{
                        animationDelay: `${Math.min(index, 8) * 35}ms`,
                      }}
                    >
                      <td className="px-5 py-[18px] sm:px-7 sm:py-5">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#16233B] text-xs font-semibold tracking-wide text-[#E3A73A] shadow-sm ring-2 ring-white transition duration-200 group-hover:scale-[1.04] group-hover:ring-[#E3A73A]/50 motion-reduce:transition-none"
                          >
                            {getInitials(provider.fullname)}
                          </span>

                          <div className="min-w-0">
                            <p className="break-words font-medium tracking-[-0.01em] text-[#16233B]">
                              {provider.fullname}
                            </p>
                            <p className="mt-1 text-xs tabular-nums tracking-wide text-[#16233B]/55 sm:hidden">
                              {provider.phone}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="hidden whitespace-nowrap px-7 py-5 text-sm tabular-nums tracking-wide text-[#16233B]/65 sm:table-cell">
                        {provider.phone}
                      </td>

                      <td className="px-5 py-[18px] sm:px-7 sm:py-5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium capitalize ring-1 ring-inset transition duration-200 group-hover:shadow-sm motion-reduce:transition-none ${
                            ROLE_STYLES[provider.role.toLowerCase()] ??
                            "bg-gray-100 text-gray-700 ring-gray-200"
                          }`}
                        >
                          {provider.role}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
};

export default AdminProviders;