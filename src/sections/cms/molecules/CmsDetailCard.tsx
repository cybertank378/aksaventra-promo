"use client";

import { AlertTriangle, FileText, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Flex } from "@/components/ui/flex";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { Typography } from "@/components/ui/typography";
import type { SiteContentBlock } from "@/modules/catalog/domain/entities/CatalogEntity";
import { SITE_CONTENT_PAGE_LABELS } from "@/modules/catalog/domain/value-objects/CatalogCode";

export interface CmsDeleteDialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly itemLabel: string;
  readonly isDeleting: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly onConfirm: () => Promise<void> | void;
}

export function CmsDeleteDialog({
  open,
  title,
  itemLabel,
  isDeleting,
  onOpenChange,
  onConfirm,
}: CmsDeleteDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="cms-confirm-delete-dialog">
        <DialogHeader>
          <Flex align="center" gap="sm">
            <Flex
              align="center"
              justify="center"
              className="size-9 shrink-0 rounded-full bg-destructive-subtle text-destructive-subtle-foreground"
            >
              <AlertTriangle className="size-4" aria-hidden="true" />
            </Flex>
            <DialogTitle>{title}</DialogTitle>
          </Flex>
          <DialogDescription>
            Anda akan menghapus{" "}
            <Typography as="span" variant="body" className="font-semibold text-foreground">
              &ldquo;{itemLabel}&rdquo;
            </Typography>{" "}
            secara permanen dari katalog Aksaventra. Tindakan ini akan dicatat pada log audit CMS.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isDeleting}>
            Batal
          </Button>
          <Button
            variant="destructive"
            onClick={() => void onConfirm()}
            disabled={isDeleting}
            data-testid="cms-confirm-delete-btn"
          >
            {isDeleting ? "Menghapus..." : "Ya, Hapus Permanen"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export interface CmsDetailCardProps {
  readonly block: SiteContentBlock;
  readonly blockTitle: string;
  readonly isMutating: boolean;
  readonly onEdit: (block: SiteContentBlock) => void;
}

export function CmsDetailCard({ block, blockTitle, isMutating, onEdit }: CmsDetailCardProps) {
  return (
    <Card
      data-testid={`cms-content-card-${block.id}`}
      className="flex flex-col justify-between rounded-2xl border-border bg-card shadow-none transition-colors hover:border-primary/40"
    >
      <CardHeader className="space-y-3">
        <Flex align="center" justify="between" gap="sm" wrap="wrap">
          <Flex align="center" gap="xs">
            <FileText className="size-4 text-primary-text" aria-hidden="true" />
            <Typography
              variant="caption"
              className="font-semibold uppercase tracking-wide text-primary-text"
            >
              {blockTitle}
            </Typography>
          </Flex>
          <Badge variant="outline">{SITE_CONTENT_PAGE_LABELS[block.pageKey]}</Badge>
        </Flex>

        <Box className="space-y-1.5">
          {block.badge ? (
            <Badge variant="secondary" className="w-fit">
              {block.badge}
            </Badge>
          ) : null}
          <CardTitle className="text-lg tracking-tight text-foreground">{block.heading}</CardTitle>
        </Box>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        <Box className="space-y-3">
          <Box className="rounded-xl border border-border/80 bg-surface-secondary p-3.5">
            <RichTextContent content={block.bodyRichText} />
          </Box>

          {block.highlights.length > 0 ? (
            <Flex wrap="wrap" gap="xs">
              {block.highlights.map((chip) => (
                <Badge key={`${block.id}-${chip}`} variant="outline">
                  {chip}
                </Badge>
              ))}
            </Flex>
          ) : null}

          {block.primaryCtaLabel || block.secondaryCtaLabel ? (
            <Flex wrap="wrap" gap="xs">
              {block.primaryCtaLabel ? (
                <Badge variant="default">CTA 1: {block.primaryCtaLabel}</Badge>
              ) : null}
              {block.secondaryCtaLabel ? (
                <Badge variant="secondary">CTA 2: {block.secondaryCtaLabel}</Badge>
              ) : null}
            </Flex>
          ) : null}
        </Box>

        <Flex align="center" justify="between" gap="sm" className="pt-2">
          <Typography variant="caption" className="font-mono text-muted-foreground">
            ID: {block.id}
          </Typography>
          <Button
            variant="outline"
            size="sm"
            disabled={isMutating}
            data-testid={`cms-content-edit-${block.id}`}
            onClick={() => onEdit(block)}
          >
            <Pencil className="size-3.5" aria-hidden="true" />
            Edit Konten
          </Button>
        </Flex>
      </CardContent>
    </Card>
  );
}
