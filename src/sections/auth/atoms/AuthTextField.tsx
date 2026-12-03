"use client";

import type { LucideIcon } from "lucide-react";
import { CheckCircle2 } from "lucide-react";
import type * as React from "react";
import { Input, type InputProps } from "@/components/ui/input";

export interface AuthTextFieldProps
  extends Omit<
    InputProps,
    | "onChange"
    | "onBlur"
    | "leftAdornment"
    | "rightAdornment"
    | "onRightAdornmentClick"
    | "rightAdornmentLabel"
    | "error"
    | "success"
  > {
  readonly label: string;
  readonly value: string;
  readonly onChangeAction: (value: string) => void;
  readonly onBlurAction?: () => void;
  readonly error?: string;
  readonly touched?: boolean;
  readonly showValid?: boolean;
  readonly leftIcon?: LucideIcon;
  readonly rightIcon?: LucideIcon;
  readonly onRightIconClickAction?: () => void;
  readonly rightIconLabel?: string;
}

export function AuthTextField({
  label,
  type = "text",
  value,
  onChangeAction,
  onBlurAction,
  error,
  touched = true,
  showValid = false,
  required,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  onRightIconClickAction,
  rightIconLabel,
  ...inputProps
}: AuthTextFieldProps) {
  const isError = Boolean(error && touched);
  const isValid = Boolean(showValid && !isError && value.trim().length > 0);

  const rightAdornment = RightIcon ? (
    <RightIcon className="size-4" aria-hidden="true" />
  ) : isValid ? (
    <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
  ) : undefined;

  return (
    <Input
      {...inputProps}
      label={label}
      type={type}
      value={value}
      required={required}
      inputSize="lg"
      error={isError ? error : undefined}
      success={isValid}
      leftAdornment={LeftIcon ? <LeftIcon className="size-4" aria-hidden="true" /> : undefined}
      rightAdornment={rightAdornment}
      onRightAdornmentClick={RightIcon ? onRightIconClickAction : undefined}
      rightAdornmentLabel={rightIconLabel}
      onChange={(event: React.ChangeEvent<HTMLInputElement>) => onChangeAction(event.target.value)}
      onBlur={() => onBlurAction?.()}
    />
  );
}
