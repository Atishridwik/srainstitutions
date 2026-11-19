"use client";

import { createContext, useContext, type ImgHTMLAttributes, type ReactNode } from "react";
import type { ImageSlot } from "@sra/platform/website-media";

const Images = createContext<Record<string, ImageSlot>>({});

export function SiteImages({ images, children }: { images: ImageSlot[]; children: ReactNode }) {
  return <Images.Provider value={Object.fromEntries(images.map((image) => [image.id, image]))}>{children}</Images.Provider>;
}

export function SiteImage({ src, srcSet, alt, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const images = useContext(Images);
  const slot = typeof src === "string" && src.startsWith("/images/campus/")
    ? src.slice("/images/campus/".length).replace(/^(front|side|aerial)-\d+\.webp$/, "$1-1440.webp")
    : "";
  const replacement = images[slot];
  return <img {...props} src={replacement?.desktop?.url || src} srcSet={replacement?.desktop ? undefined : srcSet} alt={replacement?.alt || alt || ""} />;
}
