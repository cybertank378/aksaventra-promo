"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Flex } from "@/components/ui/flex";
import { Typography } from "@/components/ui/typography";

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
