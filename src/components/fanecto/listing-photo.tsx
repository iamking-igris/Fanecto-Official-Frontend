import {
  listingImageSrcSet,
  listingImageUrl,
  type ListingImageSize,
  type ListingImageSource,
} from "@/lib/fanecto/listing-image";
import { cn } from "@/lib/utils";

export function ListingPhoto({
  photo,
  src,
  alt = "",
  size = "thumb",
  priority = false,
  sizes,
  width,
  height,
  className,
}: {
  photo?: ListingImageSource | null;
  src?: string | null;
  alt?: string;
  size?: ListingImageSize;
  priority?: boolean;
  sizes?: string;
  width?: number;
  height?: number;
  className?: string;
}) {
  const source = photo ?? (src ? { url: src } : null);
  const resolved = listingImageUrl(source, size);
  if (!resolved) return null;
  const srcSet = listingImageSrcSet(source);

  return (
    <img
      src={resolved}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "low"}
      className={cn(className)}
    />
  );
}
