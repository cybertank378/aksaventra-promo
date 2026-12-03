import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/cn";

export interface AppImageProps extends Omit<ImageProps, "alt"> {
  readonly alt: string;
}

/**
 * Atomic visual image component enforcing intrinsic dimensions (zero CLS) and accessible alt text.
 */
export function AppImage({ alt, className, unoptimized = true, ...props }: AppImageProps) {
  return (
    <Image
      alt={alt}
      unoptimized={unoptimized}
      className={cn("block max-w-full object-cover", className)}
      {...props}
    />
  );
}
