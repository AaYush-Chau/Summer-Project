import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { getDocument } from "../../api/providerAdmin.api";
import type { Provider } from "../../api/providerAdmin.api";

interface Props {
  p: Provider;
  className?: string;
}

export function ProviderAvatar({ p, className = "h-10 w-10" }: Props) {
  const key =
    p.documents?.find((d) => /profile/i.test(d.key))?.key ?? "profileImage";

  const { data: blob } = useQuery({
    queryKey: ["admin-provider-photo", p._id, p.submittedAt],
    queryFn: async ({ signal }) => {
      const result: unknown = await getDocument(p._id, key, signal);
      return result instanceof Blob ? result : (result as { data: Blob }).data;
    },
    enabled: !p.profileImage && p.verificationStatus !== "not_submitted",
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  // Creates a temporary URL for the private image and releases it afterwards
  const attachBlob = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img || !blob) return;
      const url = URL.createObjectURL(blob);
      img.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [blob]
  );

  const style = `${className} shrink-0 rounded-full object-cover`;

  if (p.profileImage) {
    return <img src={p.profileImage} alt="" className={style} />;
  }

  if (blob?.type.startsWith("image/")) {
    return <img ref={attachBlob} alt="" className={style} />;
  }

  return (
    <span
      aria-hidden="true"
      className={`${className} flex shrink-0 items-center justify-center rounded-full bg-[#F7F4EE] font-bold`}
    >
      {p.name.charAt(0)}
    </span>
  );
}