import type * as React from "react";
import { cn } from "@/lib/cn";

export interface SliderProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> {
  readonly value: number;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly onValueChange: (nextValue: number) => void;
  readonly ref?: React.Ref<HTMLInputElement>;
}

/**
 * Slider kontrol numerik (range input) yang membungkus elemen HTML native secara aman.
 */
export function Slider({
  value,
  min = 0,
  max = 100,
  step = 1,
  onValueChange,
  className,
  ref,
  ...props
}: SliderProps) {
  return (
    <input
      ref={ref}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(event) => onValueChange(Number(event.currentTarget.value))}
      className={cn(
        "h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-800 accent-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-50 [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-sky-400 [&::-moz-range-thumb]:bg-slate-50 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-sky-400 [&::-webkit-slider-thumb]:bg-slate-50 [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(56,189,248,0.65)] [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb:hover]:scale-115",
        className,
      )}
      {...props}
    />
  );
}
