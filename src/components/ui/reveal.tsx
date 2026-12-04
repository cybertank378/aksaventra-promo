"use client";

import type * as React from "react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  readonly delayMs?: 0 | 75 | 150 | 225 | 300;
  readonly direction?: "up" | "none";
}

const DELAY_CLASS_MAP: Record<NonNullable<RevealProps["delayMs"]>, string> = {
  0: "delay-0",
  75: "delay-75",
  150: "delay-150",
  225: "delay-200",
  300: "delay-300",
};

/**
 * Purposeful scroll-reveal motion primitive (GPU-composited opacity + transform only).
 * Automatically respects prefers-reduced-motion: reduce and falls back immediately when
 * IntersectionObserver is unavailable.
 */
export function Reveal({
  delayMs = 0,
  direction = "up",
  className,
  children,
  ...props
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof window === "undefined") {
      return;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      setIsVisible(true);
      return;
    }

    setIsVisible(false);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "min-w-0 transition-all duration-500 ease-out will-change-transform motion-reduce:transform-none motion-reduce:transition-none",
        DELAY_CLASS_MAP[delayMs],
        isVisible
          ? "translate-y-0 opacity-100"
          : direction === "up"
            ? "translate-y-5 opacity-0"
            : "opacity-0",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
