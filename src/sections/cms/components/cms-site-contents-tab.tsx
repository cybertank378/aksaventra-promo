"use client";

import { FileText, Pencil } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Flex } from "@/components/ui/flex";
import { Form } from "@/components/ui/form";
import { Grid } from "@/components/ui/grid";
import { Input } from "@/components/ui/input";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { Select, SelectOption } from "@/components/ui/select";
import { CardSkeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Typography } from "@/components/ui/typography";
import { updateSiteContentInputSchema } from "@/modules/catalog/application/schemas/catalog-input-schema";
import {
  SITE_CONTENT_PAGE_KEYS,
  SITE_CONTENT_PAGE_LABELS,
  type SiteContentBlock,
  type SiteContentPageKey,
} from "@/modules/catalog/domain/site-content";
import { useCmsContext } from "@/sections/cms/context/cms-context";

interface SiteContentFormState {
  badge: string;
  heading: string;
  bodyRichText: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  highlightsText: string;
}

interface SiteContentFormErrors {
  badge?: string;
  heading?: string;
  bodyRichText?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  highlights?: string;
}

const BLOCK_TITLES: Record<SiteContentBlock["id"], string> = {
  "home-hero": "Hero Beranda Utama",
  "home-features-teaser": "Ringkasan Fitur Beranda",
  "home-services-teaser": "Ringkasan Layanan Beranda",
  "home-pricing-teaser": "Ringkasan Paket Harga Beranda",
  "home-cta-banner": "Banner CTA Bawah Beranda",
  "page-fitur": "Header & Narasi Halaman /fitur",
  "page-layanan": "Header & Narasi Halaman /layanan",
  "page-harga": "Header & Narasi Halaman /harga",
  "site-footer": "Identitas & Copyright Footer Global",
};

const EMPTY_FORM: SiteContentFormState = {
  badge: "",
  heading: "",
  bodyRichText: "",
  primaryCtaLabel: "",
  secondaryCtaLabel: "",
  highlightsText: "",
};

function parseLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function CmsSiteContentsTab() {
  const { snapshot, isLoadingData, isMutating, updateCatalogItem } = useCmsContext();

  const [pageFilter, setPageFilter] = useState<"ALL" | SiteContentPageKey>("ALL");
  const [editingBlock, setEditingBlock] = useState<SiteContentBlock | null>(null);
  const [formState, setFormState] = useState<SiteContentFormState>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<SiteContentFormErrors>({});

  const siteContents = snapshot?.siteContents ?? [];

  const filteredBlocks = useMemo(() => {
    if (pageFilter === "ALL") {
      return siteContents;
    }
    return siteContents.filter((block) => block.pageKey === pageFilter);
  }, [pageFilter, siteContents]);

  const openEditModal = (block: SiteContentBlock) => {
    setEditingBlock(block);
    setFormState({
      badge: block.badge,
      heading: block.heading,
      bodyRichText: block.bodyRichText,
      primaryCtaLabel: block.primaryCtaLabel,
      secondaryCtaLabel: block.secondaryCtaLabel,
      highlightsText: block.highlights.join("\n"),
    });
    setFormErrors({});
  };

  const buildPayload = (block: SiteContentBlock, state: SiteContentFormState) => ({
    kind: "content" as const,
    id: block.id,
    badge: state.badge,
    heading: state.heading,
    bodyRichText: state.bodyRichText,
    primaryCtaLabel: state.primaryCtaLabel,
    secondaryCtaLabel: state.secondaryCtaLabel,
    highlights: parseLines(state.highlightsText),
  });

  const validateSingleField = (
    field: keyof SiteContentFormErrors,
    nextState: SiteContentFormState,
  ) => {
    if (!editingBlock) {
      return;
    }
    const parsed = updateSiteContentInputSchema.safeParse(buildPayload(editingBlock, nextState));
    if (parsed.success) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
      return;
    }
    const issue = parsed.error.issues.find((item) => item.path[0] === field);
    setFormErrors((prev) => ({ ...prev, [field]: issue?.message }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingBlock) {
      return;
    }

    const parsed = updateSiteContentInputSchema.safeParse(buildPayload(editingBlock, formState));
    if (!parsed.success) {
      const nextErrors: SiteContentFormErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          key === "badge" ||
          key === "heading" ||
          key === "bodyRichText" ||
          key === "primaryCtaLabel" ||
          key === "secondaryCtaLabel" ||
          key === "highlights"
        ) {
          nextErrors[key] = issue.message;
        }
      }
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    const label = BLOCK_TITLES[editingBlock.id] ?? editingBlock.id;
    const ok = await updateCatalogItem(parsed.data, `Konten "${label}"`);
    if (ok) {
      setEditingBlock(null);
    }
  };

  return (
    <Box className="min-w-0 space-y-4" data-testid="cms-contents-panel">
      <Card>
        <CardHeader>
          <Flex direction="responsive" align="start" justify="between" gap="md">
            <Box className="space-y-1">
              <CardTitle>Manajemen Konten Halaman &amp; Rich Text</CardTitle>
              <CardDescription>
                Seluruh headline, narasi rich text, tombol CTA, dan sorotan pada halaman publik
                dikelola langsung dari database tanpa teks hardcode.
              </CardDescription>
            </Box>
            <Box className="w-full sm:w-64">
              <Select
                aria-label="Filter halaman konten"
                value={pageFilter}
                data-testid="cms-content-page-filter"
                onChange={(event) =>
                  setPageFilter(event.target.value as "ALL" | SiteContentPageKey)
                }
              >
                <SelectOption value="ALL">Semua Halaman ({siteContents.length})</SelectOption>
                {SITE_CONTENT_PAGE_KEYS.map((pageKey) => (
                  <SelectOption key={pageKey} value={pageKey}>
                    {SITE_CONTENT_PAGE_LABELS[pageKey]}
                  </SelectOption>
                ))}
              </Select>
            </Box>
          </Flex>
        </CardHeader>
        <CardContent>
          {isLoadingData && siteContents.length === 0 ? (
            <Grid cols={2} gap="md">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </Grid>
          ) : filteredBlocks.length === 0 ? (
            <Box className="rounded-xl border border-dashed border-border p-10 text-center">
              <Typography variant="muted">
                Belum ada blok konten untuk halaman yang dipilih.
              </Typography>
            </Box>
          ) : (
            <Grid cols={2} gap="md">
              {filteredBlocks.map((block) => (
                <Card
                  key={block.id}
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
                          {BLOCK_TITLES[block.id]}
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
                      <CardTitle className="text-lg tracking-tight text-foreground">
                        {block.heading}
                      </CardTitle>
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
                        onClick={() => openEditModal(block)}
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                        Edit Konten
                      </Button>
                    </Flex>
                  </CardContent>
                </Card>
              ))}
            </Grid>
          )}
        </CardContent>
      </Card>

      <Dialog open={Boolean(editingBlock)} onOpenChange={(open) => !open && setEditingBlock(null)}>
        <DialogContent className="max-w-2xl" data-testid="cms-content-dialog">
          <DialogHeader>
            <DialogTitle>
              Edit Konten: {editingBlock ? BLOCK_TITLES[editingBlock.id] : ""}
            </DialogTitle>
            <DialogDescription>
              Gunakan Rich Text Editor untuk memformat teks tebal, miring, daftar poin, dan tautan
              aman. Perubahan langsung tayang ke halaman publik.
            </DialogDescription>
          </DialogHeader>

          <Form onSubmit={handleSubmit} noValidate>
            <Grid cols={2} gap="sm">
              <Input
                label="Badge / Label Kicker (Opsional)"
                placeholder="Contoh: Platform Asesmen Sekolah"
                value={formState.badge}
                error={formErrors.badge}
                data-testid="cms-content-badge"
                onChange={(event) => {
                  const next = { ...formState, badge: event.target.value };
                  setFormState(next);
                  if (formErrors.badge) {
                    validateSingleField("badge", next);
                  }
                }}
              />

              <Input
                label="Judul Utama (Heading)"
                placeholder="Judul singkat dan jelas"
                required
                value={formState.heading}
                error={formErrors.heading}
                data-testid="cms-content-heading"
                onChange={(event) => {
                  const next = { ...formState, heading: event.target.value };
                  setFormState(next);
                  if (formErrors.heading) {
                    validateSingleField("heading", next);
                  }
                }}
                onBlur={() => validateSingleField("heading", formState)}
              />
            </Grid>

            <RichTextEditor
              label="Isi Konten (Rich Text)"
              required
              minRows={5}
              value={formState.bodyRichText}
              error={formErrors.bodyRichText}
              helperText="Mendukung **tebal**, *miring*, ## Subjudul, - daftar poin, 1. bernomor, `kode`, dan [tautan](/harga)."
              testId="cms-content-body"
              onChange={(nextValue) => {
                const next = { ...formState, bodyRichText: nextValue };
                setFormState(next);
                if (formErrors.bodyRichText) {
                  validateSingleField("bodyRichText", next);
                }
              }}
            />

            <Grid cols={2} gap="sm">
              <Input
                label="Label Tombol CTA Utama (Opsional)"
                placeholder="Contoh: Jadwalkan Demo"
                value={formState.primaryCtaLabel}
                error={formErrors.primaryCtaLabel}
                data-testid="cms-content-primary-cta"
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, primaryCtaLabel: event.target.value }))
                }
              />

              <Input
                label="Label Tombol CTA Sekunder (Opsional)"
                placeholder="Contoh: Lihat Fitur"
                value={formState.secondaryCtaLabel}
                error={formErrors.secondaryCtaLabel}
                data-testid="cms-content-secondary-cta"
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, secondaryCtaLabel: event.target.value }))
                }
              />
            </Grid>

            <Textarea
              label="Poin Sorotan / Tag Singkat (Satu per Baris, Opsional)"
              rows={3}
              placeholder={"CBT Proctoring Aktif\nMode Hybrid Online & LAN\nSinkronisasi LMS"}
              value={formState.highlightsText}
              error={formErrors.highlights}
              helperText="Maksimal 8 poin sorotan singkat untuk badge/daftar ringkas di halaman publik."
              data-testid="cms-content-highlights"
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, highlightsText: event.target.value }))
              }
            />

            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingBlock(null)} disabled={isMutating}>
                Batal
              </Button>
              <Button type="submit" disabled={isMutating} data-testid="cms-content-submit">
                {isMutating ? "Menyimpan..." : "Simpan Konten"}
              </Button>
            </DialogFooter>
          </Form>
        </DialogContent>
      </Dialog>
    </Box>
  );
}
