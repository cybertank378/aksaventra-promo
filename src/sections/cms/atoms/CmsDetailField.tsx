"use client";

import { Badge } from "@/components/ui/badge";
import type { CatalogAuditAction } from "@/modules/catalog/domain/interfaces/CatalogInterfaces";
import {
  INQUIRY_REQUEST_TYPE_LABELS,
  INQUIRY_STATUS_LABELS,
  type InquiryRequestType,
  type InquiryStatus,
} from "@/modules/inquiry/domain/value-objects/InquiryCode";

export function formatCmsTimestamp(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function getCmsInquiryStatusVariant(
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

export function CmsDetailField({
  status,
  className,
}: {
  readonly status: InquiryStatus;
  readonly className?: string;
}) {
  return (
    <Badge variant={getCmsInquiryStatusVariant(status)} className={className}>
      {INQUIRY_STATUS_LABELS[status]}
    </Badge>
  );
}

export function CmsRequestTypeBadge({ requestType }: { readonly requestType: InquiryRequestType }) {
  return (
    <Badge variant={requestType === "PARTNERSHIP" ? "success" : "secondary"}>
      {INQUIRY_REQUEST_TYPE_LABELS[requestType]}
    </Badge>
  );
}

export function CmsAuditActionBadge({ action }: { readonly action: CatalogAuditAction }) {
  return (
    <Badge
      variant={action === "DELETE" ? "destructive" : action === "CREATE" ? "success" : "secondary"}
    >
      {action}
    </Badge>
  );
}
