import { useEffect, useState } from "react";
import { CalendarCheck } from "lucide-react";
import { getAdminBookings } from "../../api/admin.api";

interface Booking {
  _id: string;
  service?: string;
  bookingDate?: string;
  bookingTime?: string;
  status?: string;
}

const STYLES = `
@keyframes ab-enter {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes ab-row-enter {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes ab-float {
  0%, 100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(0, -8px, 0);
  }
}

@keyframes ab-float-reverse {
  0%, 100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(0, 7px, 0);
  }
}

@keyframes ab-dash {
  to {
    stroke-dashoffset: -80;
  }
}

.ab-enter {
  animation: ab-enter 500ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.ab-row-enter {
  animation: ab-row-enter 400ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.ab-float {
  animation: ab-float 9s ease-in-out infinite;
}

.ab-float-reverse {
  animation: ab-float-reverse 11s ease-in-out infinite;
}

.ab-dash {
  animation: ab-dash 18s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .ab-enter,
  .ab-row-enter,
  .ab-float,
  .ab-float-reverse,
  .ab-dash {
    animation: none !important;
  }
}
`;

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-[#E3A73A]/15 text-[#7A5410] ring-[#E3A73A]/40",
  confirmed: "bg-[#16233B]/[0.06] text-[#16233B] ring-[#16233B]/15",
  completed: "bg-[#16233B]/[0.06] text-[#16233B] ring-[#16233B]/15",
  "in-progress": "bg-[#E3A73A]/15 text-[#7A5410] ring-[#E3A73A]/40",
  in_progress: "bg-[#E3A73A]/15 text-[#7A5410] ring-[#E3A73A]/40",
  cancelled: "bg-[#F26B5E]/10 text-[#A93A30] ring-[#F26B5E]/30",
  canceled: "bg-[#F26B5E]/10 text-[#A93A30] ring-[#F26B5E]/30",
};

const AdminBookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBookings = async () => {
      try {
        const response = await getAdminBookings();

        if (response.status) {
          setBookings(response.data);
        }
      } catch (error) {
        console.error("Failed to load bookings:", error);
      } finally {
        setLoading(false);
      }
    };

    loadBookings();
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
          className="ab-float absolute -right-24 -top-24 h-[390px] w-[490px]"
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
            className="ab-dash"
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
          className="ab-float-reverse absolute -bottom-24 -left-24 h-80 w-80"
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
            className="ab-dash"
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
              id="admin-bookings-dot-grid"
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
            fill="url(#admin-bookings-dot-grid)"
          />
        </svg>
      </div>

      <div className="ab-enter relative z-10 mx-auto w-full max-w-5xl">
        <header className="mb-7 flex items-center gap-4 sm:mb-9">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#16233B] text-[#E3A73A] shadow-[0_8px_20px_rgba(22,35,59,0.14)] transition duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(22,35,59,0.2)] motion-reduce:transition-none">
            <CalendarCheck size={24} aria-hidden="true" />
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#16233B] sm:text-3xl">
              Bookings
            </h1>
            <p className="mt-1.5 text-sm leading-6 text-[#16233B]/60 sm:text-base">
              Monitor customer service bookings.
            </p>
          </div>

          {/* Booking calendar illustration */}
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
                className="ab-dash"
                d="M43 56C65 56 72 43 83 40M137 40C148 43 155 56 177 56"
                stroke="#16233B"
                strokeOpacity="0.16"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="4 5"
              />

              <rect
                x="82"
                y="4"
                width="56"
                height="72"
                rx="16"
                fill="#16233B"
              />
              <path
                d="M96 14V21M124 14V21"
                stroke="#E3A73A"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <rect
                x="92"
                y="23"
                width="36"
                height="34"
                rx="7"
                fill="#FFFFFF"
                fillOpacity="0.07"
                stroke="#E3A73A"
                strokeOpacity="0.5"
              />
              <path
                d="M92 32H128"
                stroke="#E3A73A"
                strokeOpacity="0.5"
              />
              <circle cx="101" cy="41" r="1.8" fill="#FFFFFF" fillOpacity="0.7" />
              <circle cx="110" cy="41" r="1.8" fill="#FFFFFF" fillOpacity="0.7" />
              <circle cx="119" cy="41" r="1.8" fill="#FFFFFF" fillOpacity="0.7" />
              <circle cx="101" cy="49" r="1.8" fill="#FFFFFF" fillOpacity="0.7" />
              <circle cx="110" cy="49" r="1.8" fill="#FFFFFF" fillOpacity="0.7" />

              <circle
                cx="127"
                cy="60"
                r="13"
                fill="#E3A73A"
                stroke="#F7F4EE"
                strokeWidth="3"
              />
              <path
                d="M121.5 60L125.2 63.5L132.5 56.5"
                stroke="#16233B"
                strokeWidth="1.8"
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
              <rect
                x="21"
                y="51"
                width="14"
                height="13"
                rx="3"
                stroke="#16233B"
                strokeOpacity="0.5"
              />
              <path
                d="M24 48V53M32 48V53M21 56H35"
                stroke="#E3A73A"
                strokeWidth="1.4"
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
                cy="57"
                r="8"
                stroke="#F26B5E"
                strokeOpacity="0.7"
                strokeWidth="1.4"
              />
              <path
                d="M192 52V57L195.5 59"
                stroke="#F26B5E"
                strokeOpacity="0.7"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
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
                  <th className="px-5 py-4 md:w-[42%] md:px-7 md:py-[18px]">
                    Service
                  </th>
                  <th className="hidden px-7 py-[18px] md:table-cell">
                    Date
                  </th>
                  <th className="hidden px-7 py-[18px] md:table-cell">
                    Time
                  </th>
                  <th className="px-5 py-4 md:px-7 md:py-[18px]">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#16233B]/[0.07]">
                {loading ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-16 text-center text-sm text-[#16233B]/55"
                    >
                      <span className="animate-pulse motion-reduce:animate-none">
                        Loading bookings...
                      </span>
                    </td>
                  </tr>
                ) : bookings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="ab-row-enter px-6 py-16 text-center text-sm text-[#16233B]/55"
                    >
                      No bookings found.
                    </td>
                  </tr>
                ) : (
                  bookings.map((booking, index) => (
                    <tr
                      key={booking._id}
                      className="ab-row-enter group transition-colors duration-200 hover:bg-[#F7F4EE]/60 motion-reduce:transition-none"
                      style={{
                        animationDelay: `${Math.min(index, 8) * 35}ms`,
                      }}
                    >
                      <td className="px-5 py-[18px] md:px-7 md:py-5">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F4EE] text-[#16233B] ring-1 ring-inset ring-[#16233B]/[0.07] transition duration-200 group-hover:bg-[#E3A73A]/15 group-hover:text-[#7A5410] motion-reduce:transition-none"
                          >
                            <CalendarCheck size={18} />
                          </span>

                          <div className="min-w-0">
                            <p className="break-words font-medium tracking-[-0.01em] text-[#16233B]">
                              {booking.service || "-"}
                            </p>

                            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tabular-nums tracking-wide text-[#16233B]/55 md:hidden">
                              <span>{booking.bookingDate || "-"}</span>
                              <span
                                aria-hidden="true"
                                className="text-[#E3A73A]"
                              >
                                •
                              </span>
                              <span>{booking.bookingTime || "-"}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="hidden whitespace-nowrap px-7 py-5 tabular-nums tracking-wide text-[#16233B]/65 md:table-cell">
                        {booking.bookingDate || "-"}
                      </td>

                      <td className="hidden whitespace-nowrap px-7 py-5 tabular-nums tracking-wide text-[#16233B]/65 md:table-cell">
                        {booking.bookingTime || "-"}
                      </td>

                      <td className="px-5 py-[18px] md:px-7 md:py-5">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium capitalize ring-1 ring-inset transition duration-200 group-hover:shadow-sm motion-reduce:transition-none ${
                            STATUS_STYLES[
                              (booking.status ?? "").trim().toLowerCase()
                            ] ?? "bg-gray-100 text-gray-700 ring-gray-200"
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="mr-1.5 size-1.5 rounded-full bg-current opacity-70"
                          />
                          {booking.status || "-"}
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

export default AdminBookings;