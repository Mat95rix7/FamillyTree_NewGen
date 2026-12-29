"use client";

import Image, { type ImageProps } from "next/image";
import { photoImageProps } from "@/lib/imageLoader";

interface PhotoImageProps extends Omit<ImageProps, "loader" | "src"> {
  src: string;
  alt: string;
  /** Taille affichée en pixels (sert au loader ImageKit et à `sizes`). */
  pixelSize: number;
}

/**
 * Enveloppe client de `next/image` : le loader (`imageKitLoader`) est une
 * fonction, il ne peut donc pas être passé depuis un Server Component.
 * Le calcul du loader est fait ici, côté client, à partir de `src`.
 */
export default function PhotoImage({
  pixelSize,
  sizes,
  src,
  alt,
  ...rest
}: PhotoImageProps) {
  const photoProps = photoImageProps(src, pixelSize);

  return (
    <Image
      {...rest}
      src={src}
      alt={alt}
      loader={photoProps.loader}
      sizes={sizes ?? photoProps.sizes}
    />
  );
}
