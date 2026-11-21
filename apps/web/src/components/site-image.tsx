"use client";

import { createContext, useContext, type ImgHTMLAttributes, type ReactNode } from "react";
import { responsiveUploadWidths, type ImageSlot } from "@sra/platform/website-media";

const Images = createContext<Record<string, ImageSlot>>({});

export function SiteImages({ images, children }: { images: ImageSlot[]; children: ReactNode }) {
  return <Images.Provider value={Object.fromEntries(images.map((image) => [image.id, image]))}>{children}</Images.Provider>;
}

export function SiteImage({ src, srcSet, sizes, alt, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const images = useContext(Images);
  const slot = typeof src === "string" && src.startsWith("/images/campus/")
    ? src.slice("/images/campus/".length).replace(/^(front|side|aerial)-\d+\.webp$/, "$1-1440.webp")
    : "";
  const replacement = images[slot];
  const upload = replacement?.desktop?.url;
  const responsive = upload && slot !== "logo.webp";
  const displaySrc = slot === "logo.webp" ? "/images/campus/logo-320.webp" : src;
  return <img {...props} src={upload || displaySrc}
    srcSet={responsive ? responsiveUploadWidths.map((width) => `${upload}?w=${width} ${width}w`).join(", ") : upload ? undefined : srcSet}
    sizes={sizes || (responsive ? "(max-width: 760px) 100vw, 50vw" : undefined)} alt={replacement?.alt || alt || ""} />;
}
