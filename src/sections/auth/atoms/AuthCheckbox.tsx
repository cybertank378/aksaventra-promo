"use client";

import type { ReactNode } from "react";
import { Checkbox } from "@/components/ui/checkbox";

export interface AuthCheckboxProps {
  readonly label: ReactNode;
  readonly checked: boolean;
  readonly onChangeAction: (checked: boolean) => void;
  readonly disabled?: boolean;
  readonly className?: string;
  readonly testId?: string;
}

export function AuthCheckbox({
  label,
  checked,
  onChangeAction,
  disabled = false,
  className,
  testId,
}: AuthCheckboxProps) {
  return (
    <Checkbox
      label={label}
      checked={checked}
      onCheckedChange={onChangeAction}
      disabled={disabled}
      containerClassName={className}
      data-testid={testId}
    />
  );
}
