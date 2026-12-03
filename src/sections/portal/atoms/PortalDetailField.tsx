"use client";

import type * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Flex } from "@/components/ui/flex";
import { Typography } from "@/components/ui/typography";
import {
  INQUIRY_REQUEST_TYPE_LABELS,
  INQUIRY_STATUS_LABELS,
  type InquiryRequestType,
  type InquiryStatus,
} from "@/modules/inquiry/domain/value-objects/InquiryCode";

export function formatPortalTimestamp(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function getPortalStatusBadgeVariant(
  status: InquiryStatus,
): "default" | "warning" | "success" | "outline" {
  switch (status) {
    case "NEW":
      return "default";
    case "CONTACTED":
      return "warning";
    case "DEMO_SCHEDULED":
      return "success";
    case "CLOSED":
      return "outline";
  }
}

export interface PortalStatusBadgeProps {
  readonly status: InquiryStatus;
  readonly testId?: string;
  readonly className?: string;
}

export function PortalStatusBadge({ status, testId, className }: PortalStatusBadgeProps) {
  return (
    <Badge variant={getPortalStatusBadgeVariant(status)} data-testid={testId} className={className}>
      {INQUIRY_STATUS_LABELS[status]}
    </Badge>
  );
}

export interface PortalRequestTypeBadgeProps {
  readonly requestType: InquiryRequestType;
}

export function PortalRequestTypeBadge({ requestType }: PortalRequestTypeBadgeProps) {
  return (
    <Badge variant={requestType === "PARTNERSHIP" ? "success" : "secondary"}>
      {INQUIRY_REQUEST_TYPE_LABELS[requestType]}
    </Badge>
  );
}

export interface PortalDetailFieldProps {
  readonly icon: React.ComponentType<{ className?: string }>;
  readonly label: string;
  readonly value: string;
}

export function PortalDetailField({ icon: Icon, label, value }: PortalDetailFieldProps) {
  return (
    <Box className="rounded-xl border border-border/80 bg-surface-secondary/50 p-3">
      <Flex align="center" gap="xs">
        <Icon className="size-3.5 shrink-0 text-primary-text" aria-hidden="true" />
        <Typography variant="caption" className="font-semibold">
          {label}
        </Typography>
      </Flex>
      <Typography variant="caption" className="mt-1 block text-foreground">
        {value}
      </Typography>
    </Box>
  );
}
