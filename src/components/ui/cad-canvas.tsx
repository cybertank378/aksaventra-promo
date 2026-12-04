import type * as React from "react";
import { cn } from "@/lib/cn";

export interface CadCanvasProps extends React.CanvasHTMLAttributes<HTMLCanvasElement> {
  readonly ref?: React.Ref<HTMLCanvasElement>;
}

/**
 * Wrapper primitif untuk viewport WebGL / 3D CAD canvas di dalam layer sections/app.
 */
export function CadCanvas({ className, ref, ...props }: CadCanvasProps) {
  return (
    <canvas
      ref={ref}
      className={cn("block h-full w-full touch-none select-none outline-none", className)}
      {...props}
    />
  );
}
