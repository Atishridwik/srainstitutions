"use client";

import { mediaById } from "@/lib/media/catalog";
import { useMedia, useVariantUrl } from "./media-provider";

export function ManagedImage({ id, desktop, mobile, width, height, alt, eager = false }: {
  id: string; desktop: string; mobile: string; width: number; height: number; alt: string; eager?: boolean;
}) {
  const { images } = useMedia();
  const replacement = images[id];
  const d = replacement?.desktop;
  const m = replacement?.mobile;
  const desktopUrl = useVariantUrl(d), mobileUrl = useVariantUrl(m);
  const caption = mediaById.get(id)?.caption;
  return <>
    <picture><source media="(max-width: 1000px)" srcSet={mobileUrl ? (width <= 480 ? `${mobileUrl}?w=480` : `${mobileUrl}?w=768 1x, ${mobileUrl}?w=1440 2x`) : mobile} /><img
      src={desktopUrl || desktop} width={width} height={height} alt={replacement?.alt ?? alt}
      data-media-id={id} data-desktop-replaced={Boolean(d)} data-mobile-replaced={Boolean(m)}
      loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="async"
    /></picture>
    {caption && <span className={`managed-photo-caption ${id === "philosophy-pouring" ? "managed-activity-caption" : ""}`} data-show-desktop={Boolean(d)} data-show-mobile={Boolean(m)}>{caption}</span>}
  </>;
}
