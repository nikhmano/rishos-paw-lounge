import Image from "next/image";
import type { ArtGroup } from "@/content/guide-art";
import { cn } from "@/lib/utils";

/**
 * One picture from the Figma frame, rebuilt from its original layers.
 * Every layer keeps its own file at its own size, so nothing is merged or stretched.
 * `vw` is how wide the group shows on a phone (percent of the screen) for the srcset.
 */
export function Art({
  art,
  alt = "",
  className,
  vw = 90,
  priority,
}: {
  art: ArtGroup;
  alt?: string;
  className?: string;
  vw?: number;
  priority?: boolean;
}) {
  return (
    <div
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={cn("relative", className)}
      style={{ aspectRatio: `${art.w} / ${art.h}` }}
    >
      {art.layers.map((l, i) => (
        <div
          key={i}
          className="absolute"
          style={{ left: `${l.l}%`, top: `${l.t}%`, width: `${l.w}%`, height: `${l.h}%` }}
        >
          <Image
            src={l.f}
            alt=""
            fill
            priority={priority}
            quality={90}
            sizes={`(min-width: 1024px) ${Math.round((art.w * l.w) / 100)}px, ${Math.max(10, Math.round((vw * l.w) / 100))}vw`}
            className="object-fill"
          />
        </div>
      ))}
    </div>
  );
}
