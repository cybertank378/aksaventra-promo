import type * as React from "react";
import { cn } from "@/lib/cn";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: React.Ref<HTMLDivElement>;
}

/**
 * Antislop UI Skeleton primitive with explicit stable dimensions
 * to prevent Cumulative Layout Shift (CLS) while content loads.
 */
export function Skeleton({ className, ref, ...props }: SkeletonProps) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-slate-200/80", className)}
      {...props}
    />
  );
}

export interface CardSkeletonProps {
  className?: string;
}

export function CardSkeleton({ className }: CardSkeletonProps) {
  return (
    <output
      aria-label="Memuat kartu konten"
      className={cn("block rounded-xl border border-border bg-card p-6 shadow-xs", className)}
    >
      <div className="space-y-4">
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-6 w-3/4" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <Skeleton className="h-10 w-full rounded-lg" />
      </div>
    </output>
  );
}

export interface TableRowSkeletonProps {
  columns?: number;
}

export function TableRowSkeleton({ columns = 4 }: TableRowSkeletonProps) {
  const columnKeys = Array.from({ length: columns }, (_, index) => `skeleton-col-${index}`);

  return (
    <tr className="border-b border-border">
      {columnKeys.map((key) => (
        <td key={key} className="px-4 py-3.5">
          <Skeleton className="h-5 w-full max-w-40" />
        </td>
      ))}
    </tr>
  );
}
