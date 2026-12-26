"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

// Keep image dimensions stable while giving slow images a visible placeholder.
type LoadingImageProps = ImageProps & { showLoadingPlaceholder?: boolean };

export function LoadingImage(props: LoadingImageProps) {
  const key = typeof props.src === "string" ? props.src : JSON.stringify(props.src);
  return <ImageWithLoading key={key} {...props} />;
}

function isUnconfiguredExternalUrl(src: ImageProps["src"]): boolean {
  if (typeof src !== "string") return false;
  if (!src.startsWith("http://") && !src.startsWith("https://")) return false;
  try {
    const { hostname } = new URL(src);
    return !hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return true;
  }
}

function ImageWithLoading({ onLoad, onError, alt, unoptimized, showLoadingPlaceholder = true, ...props }: LoadingImageProps) {
  const [loading, setLoading] = useState(true);
  const shouldUnoptimize = unoptimized ?? isUnconfiguredExternalUrl(props.src);
  return (
    <>
      {loading && showLoadingPlaceholder && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 animate-pulse bg-[#d9c9b6]/60 motion-reduce:animate-none" />
      )}
      <Image
        {...props}
        alt={alt}
        unoptimized={shouldUnoptimize}
        onLoad={(event) => { setLoading(false); onLoad?.(event); }}
        onError={(event) => { setLoading(false); onError?.(event); }}
      />
    </>
  );
}
