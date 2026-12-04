"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/ui/theme-provider";
import { cn } from "@/lib/cn";

export interface ThemeToggleProps {
  readonly showLabel?: boolean;
  readonly className?: string;
}

export function ThemeToggle({ showLabel = false, className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const label = isDark ? "Mode Terang" : "Mode Gelap";

  return (
    <Button
      variant="outline"
      size={showLabel ? "sm" : "icon"}
      aria-label={isDark ? "Aktifkan tema terang" : "Aktifkan tema gelap"}
      aria-pressed={isDark}
      title={label}
      data-testid="theme-toggle-btn"
      className={cn("shrink-0", className)}
      onClick={toggleTheme}
    >
      {isDark ? (
        <Sun className="size-4 text-amber-400" aria-hidden="true" />
      ) : (
        <Moon className="size-4 text-foreground" aria-hidden="true" />
      )}
      {showLabel ? <span>{label}</span> : null}
    </Button>
  );
}
