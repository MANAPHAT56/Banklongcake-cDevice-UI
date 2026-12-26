import { CakeSlice } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Props = { src: string | null | undefined; alt: string; className?: string };

export function CakeImage({ src, alt, className }: Props) {
  const [failed, setFailed] = useState(false);
  const url = src?.trim();

  useEffect(() => setFailed(false), [url]);

  return (
    <div className={cn("grid place-items-center overflow-hidden bg-surface-sunken text-fg-muted", className)}>
      {url && !failed ? (
        <img
          src={url}
          alt={alt}
          className="h-full w-full object-cover"
          loading="lazy"
          draggable={false}
          onError={() => setFailed(true)}
        />
      ) : (
        <CakeSlice aria-hidden="true" className="size-8" />
      )}
    </div>
  );
}
