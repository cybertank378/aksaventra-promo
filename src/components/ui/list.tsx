import type * as React from "react";
import { cn } from "@/lib/cn";

export interface ListProps extends React.HTMLAttributes<HTMLUListElement | HTMLOListElement> {
  ordered?: boolean;
  ref?: React.Ref<HTMLUListElement | HTMLOListElement>;
}

export function List({ ordered = false, className, ref, ...props }: ListProps) {
  if (ordered) {
    return (
      <ol
        ref={ref as React.Ref<HTMLOListElement>}
        className={cn("list-decimal space-y-2 pl-5", className)}
        {...props}
      />
    );
  }

  return (
    <ul
      ref={ref as React.Ref<HTMLUListElement>}
      className={cn("list-none space-y-2", className)}
      {...props}
    />
  );
}

export interface ListItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  ref?: React.Ref<HTMLLIElement>;
}

export function ListItem({ className, ref, ...props }: ListItemProps) {
  return <li ref={ref} className={cn("text-sm leading-relaxed", className)} {...props} />;
}
