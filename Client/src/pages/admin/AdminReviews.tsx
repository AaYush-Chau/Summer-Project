import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { getAdminReviews } from "../../api/admin.api";

interface Review {
  _id: string;
  rating: number;
  comment?: string;
}

const STYLES = `
@keyframes ar-enter {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes ar-row-enter {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes ar-float {
  0%, 100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(0, -8px, 0);
  }
}

@keyframes ar-float-reverse {
  0%, 100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(0, 7px, 0);
  }
}

@keyframes ar-dash {
  to {
    stroke-dashoffset: -80;
  }
}

.ar-enter {
  animation: ar-enter 500ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.ar-row-enter {
  animation: ar-row-enter 400ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.ar-float {
  animation: ar-float 9s ease-in-out infinite;
}

.ar-float-reverse {
  animation: ar-float-reverse 11s ease-in-out infinite;
}

.ar-dash {
  animation: ar-dash 18s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .ar-enter,
  .ar-row-enter,
  .ar-float,
  .ar-float-reverse,
  .ar-dash {
    animation: none !important;
  }
}
`;

const AdminReviews = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReviews = async () => {
      try {
        const response = await getAdminReviews();

        if (response.status) {
          setReviews(response.data);
        }
      } catch (error) {
        console.error("Failed to load reviews:", error);
      } finally {
        setLoading(false);
      }
    };

    loadReviews();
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
          className="ar-float absolute -right-24 -top-24 h-[390px] w-[490px]"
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
            className="ar-dash"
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
          className="ar-float-reverse absolute -bottom-24 -left-24 h-80 w-80"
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
            className="ar-dash"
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
              id="admin-reviews-dot-grid"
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
            fill="url(#admin-reviews-dot-grid)"
          />
        </svg>
      </div>

      <div className="ar-enter relative z-10 mx-auto w-full max-w-5xl">
        <header className="mb-7 flex items-center gap-4 sm:mb-9">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#16233B] text-[#E3A73A] shadow-[0_8px_20px_rgba(22,35,59,0.14)] transition duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(22,35,59,0.2)] motion-reduce:transition-none">
            <Star size={24} aria-hidden="true" />
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#16233B] sm:text-3xl">
              Reviews
            </h1>
            <p className="mt-1.5 text-sm leading-6 text-[#16233B]/60 sm:text-base">
              Monitor customer reviews.
            </p>
          </div>

          {/* Review illustration */}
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
                className="ar-dash"
                d="M43 56C65 56 72 43 82 40M138 40C149 43 155 56 177 56"
                stroke="#16233B"
                strokeOpacity="0.16"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="4 5"
              />

              <rect
                x="80"
                y="4"
                width="60"
                height="76"
                rx="18"
                fill="#16233B"
              />
              <circle
                cx="110"
                cy="29"
                r="16"
                fill="#E3A73A"
                fillOpacity="0.12"
              />
              <path
                d="M110 18L112.9 24.1L119.7 25L114.8 29.7L116 36.5L110 33.3L104 36.5L105.2 29.7L100.3 25L107.1 24.1L110 18Z"
                fill="#E3A73A"
              />
              <path
                d="M96 51H124M96 59H118M96 67H111"
                stroke="#FFFFFF"
                strokeOpacity="0.55"
                strokeWidth="1.5"
                strokeLinecap="round"
              />

              <rect
                x="12"
                y="40"
                width="32"
                height="34"
                rx="11"
                fill="#FFFFFF"
                stroke="#16233B"
                strokeOpacity="0.1"
              />
              <path
                d="M21 51H35M21 58H35M21 65H30"
                stroke="#16233B"
                strokeOpacity="0.4"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <path
                d="M20 46L21.5 48.5L24 49L22.2 50.8L22.6 53.3L20.5 52.3L18.3 53.3L18.7 50.8L17 49L19.4 48.5L20 46Z"
                fill="#E3A73A"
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
              <path
                d="M192 48L194.4 53.1L200 53.8L195.9 57.7L197 63.2L192 60.5L187 63.2L188.1 57.7L184 53.8L189.6 53.1L192 48Z"
                fill="#F26B5E"
                fillOpacity="0.7"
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
                  <th className="w-[150px] px-5 py-4 sm:w-[190px] sm:px-7 sm:py-[18px]">
                    Rating
                  </th>
                  <th className="px-5 py-4 sm:px-7 sm:py-[18px]">
                    Comment
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#16233B]/[0.07]">
                {loading ? (
                  <tr>
                    <td
                      colSpan={2}
                      className="px-6 py-16 text-center text-sm text-[#16233B]/55"
                    >
                      <span className="animate-pulse motion-reduce:animate-none">
                        Loading reviews...
                      </span>
                    </td>
                  </tr>
                ) : reviews.length === 0 ? (
                  <tr>
                    <td
                      colSpan={2}
                      className="ar-row-enter px-6 py-16 text-center text-sm text-[#16233B]/55"
                    >
                      No reviews found.
                    </td>
                  </tr>
                ) : (
                  reviews.map((review, index) => (
                    <tr
                      key={review._id}
                      className="ar-row-enter group transition-colors duration-200 hover:bg-[#F7F4EE]/60 motion-reduce:transition-none"
                      style={{
                        animationDelay: `${Math.min(index, 8) * 35}ms`,
                      }}
                    >
                      <td className="px-5 py-[18px] align-top sm:px-7 sm:py-5">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#E3A73A]/10 text-[#E3A73A] ring-1 ring-inset ring-[#E3A73A]/20 transition duration-200 group-hover:scale-[1.04] group-hover:bg-[#E3A73A]/15 motion-reduce:transition-none"
                          >
                            <Star
                              size={18}
                              className="fill-[#E3A73A]"
                            />
                          </span>

                          <div>
                            <p className="whitespace-nowrap font-semibold tabular-nums tracking-[-0.01em] text-[#16233B]">
                              {review.rating}/5
                            </p>

                            <div
                              className="mt-1.5 flex items-center gap-0.5"
                              aria-hidden="true"
                            >
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  size={10}
                                  strokeWidth={1.6}
                                  className={
                                    star <= Math.round(review.rating)
                                      ? "fill-[#E3A73A] text-[#E3A73A]"
                                      : "fill-transparent text-[#16233B]/20"
                                  }
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-[18px] align-top sm:px-7 sm:py-5">
                        <p className="max-w-2xl whitespace-pre-wrap break-words leading-6 text-[#16233B]/65">
                          {review.comment || "-"}
                        </p>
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

export default AdminReviews;