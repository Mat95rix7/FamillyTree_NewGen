import type { ImageLoaderProps } from "next/image";

const IMAGEKIT_HOST = "ik.imagekit.io";

export function isImageKitUrl(src: string): boolean {
  try {
    return new URL(src).hostname === IMAGEKIT_HOST;
  } catch {
    return false;
  }
}

/**
 * Loader next/image pour ImageKit : les transformations sont faites par le CDN
 * ImageKit (pas de double optimisation ni de coût Vercel Image Optimization).
 */
export function imageKitLoader({ src, width, quality }: ImageLoaderProps): string {
  try {
    const url = new URL(src);
    url.searchParams.set(
      "tr",
      `w-${width},h-${width},fo-auto,f-auto,q-${quality ?? 75}`
    );
    return url.toString();
  } catch {
    return src;
  }
}

/** Retourne les props loader/sizes adaptées à une photo (ImageKit ou locale). */
export function photoImageProps(
  src: string,
  pixelSize: number
): {
  loader: typeof imageKitLoader | undefined;
  sizes: string;
} {
  return {
    loader: isImageKitUrl(src) ? imageKitLoader : undefined,
    sizes: `${pixelSize}px`,
  };
}
