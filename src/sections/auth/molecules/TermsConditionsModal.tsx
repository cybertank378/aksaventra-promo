"use client";

import { useEffect, useRef, useState } from "react";
import { Box } from "@/components/ui/box";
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
import { List, ListItem } from "@/components/ui/list";
import { Separator } from "@/components/ui/separator";
import { Typography } from "@/components/ui/typography";
import { AuthCheckbox } from "@/sections/auth/atoms/AuthCheckbox";
import {
  AKSAVENTRA_TERMS_CLAUSES,
  AKSAVENTRA_TERMS_TITLE,
  AKSAVENTRA_TERMS_UPDATED,
} from "@/sections/auth/atoms/AuthTermsContent";

export interface TermsConditionsModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onAgree?: () => void;
}

export function TermsConditionsModal({ open, onClose, onAgree }: TermsConditionsModalProps) {
  const [checked, setChecked] = useState(false);
  const [hasReadAll, setHasReadAll] = useState(false);
  const contentRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    setChecked(false);
    setHasReadAll(false);

    const frameId = window.requestAnimationFrame(() => {
      const element = contentRef.current;
      if (!element) {
        return;
      }
      element.scrollTop = 0;
      if (element.scrollHeight <= element.clientHeight + 8) {
        setHasReadAll(true);
      }
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [open]);

  const handleScroll = () => {
    const element = contentRef.current;
    if (!element) {
      return;
    }
    const threshold = 8;
    const isBottom = element.scrollTop + element.clientHeight >= element.scrollHeight - threshold;
    if (isBottom) {
      setHasReadAll(true);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose();
        }
      }}
    >
      <DialogContent className="max-w-2xl" data-testid="auth-terms-modal">
        <DialogHeader>
          <DialogTitle>{AKSAVENTRA_TERMS_TITLE}</DialogTitle>
          <DialogDescription>
            Harap baca ketentuan layanan berikut hingga selesai sebelum melanjutkan pendaftaran akun
            sekolah ({AKSAVENTRA_TERMS_UPDATED}).
          </DialogDescription>
        </DialogHeader>

        <Box className="relative">
          <Box
            ref={contentRef}
            onScroll={handleScroll}
            data-testid="auth-terms-scroll-area"
            className="max-h-[50vh] space-y-5 overflow-y-auto pr-2"
          >
            {AKSAVENTRA_TERMS_CLAUSES.map((clause) => (
              <Flex key={clause.heading} direction="col" gap="xs">
                <Typography variant="h4" className="text-sm font-semibold text-foreground">
                  {clause.heading}
                </Typography>
                {clause.paragraphs.map((paragraph) => (
                  <Typography
                    key={paragraph}
                    variant="caption"
                    className="leading-relaxed text-muted-foreground"
                  >
                    {paragraph}
                  </Typography>
                ))}
                {clause.bullets ? (
                  <List className="list-disc space-y-1 pl-5">
                    {clause.bullets.map((bullet) => (
                      <ListItem key={bullet} className="text-xs leading-relaxed text-foreground/90">
                        {bullet}
                      </ListItem>
                    ))}
                  </List>
                ) : null}
              </Flex>
            ))}
          </Box>

          {!hasReadAll ? (
            <Box
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 left-0 h-10 bg-linear-to-t from-card to-transparent"
            />
          ) : null}
        </Box>

        <Separator />

        <Flex direction="col" gap="md">
          {onAgree ? (
            <AuthCheckbox
              checked={checked}
              disabled={!hasReadAll}
              onChangeAction={setChecked}
              testId="auth-terms-agree-checkbox"
              label={
                hasReadAll
                  ? "Saya telah membaca dan menyetujui Syarat & Ketentuan Layanan Aksaventra"
                  : "Gulir ke bagian bawah ketentuan untuk mengaktifkan persetujuan"
              }
            />
          ) : null}

          <DialogFooter>
            <Button variant="ghost" onClick={onClose}>
              Tutup
            </Button>
            {onAgree ? (
              <Button disabled={!checked} onClick={onAgree} data-testid="auth-terms-confirm-btn">
                Setuju &amp; Lanjutkan
              </Button>
            ) : null}
          </DialogFooter>
        </Flex>
      </DialogContent>
    </Dialog>
  );
}
