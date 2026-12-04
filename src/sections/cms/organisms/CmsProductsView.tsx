"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { type FormEvent, useState } from "react";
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
import { TableRowSkeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Typography } from "@/components/ui/typography";
import type { ProductOverview } from "@/modules/catalog/domain/entities/CatalogEntity";
import {
  PRODUCT_ICON_KEYS,
  type ProductIconKey,
  PUBLICATION_STATUSES,
  type PublicationStatus,
} from "@/modules/catalog/domain/value-objects/CatalogCode";
import {
  type CreateCatalogItemInput,
  createProductOverviewInputSchema,
  type DeleteCatalogItemInput,
  type UpdateCatalogItemInput,
} from "@/modules/catalog/infrastructure/validators/catalog.validator";
import { CmsDeleteDialog } from "@/sections/cms/molecules/CmsDetailCard";

const ICON_KEY_LABELS: Record<ProductIconKey, string> = {
  "shield-check": "Keamanan & Proctoring (Shield)",
  server: "Server & Portable Engine (Server)",
  "refresh-cw": "Sinkronisasi LMS (Refresh)",
  cpu: "Performa & Komputasi (CPU)",
  layers: "Arsitektur Modular (Layers)",
  "graduation-cap": "Akademik Sekolah (Graduation)",
};

interface ProductFormState {
  title: string;
  tagline: string;
  summary: string;
  iconKey: ProductIconKey;
  highlightsText: string;
  status: PublicationStatus;
}

interface ProductFormErrors {
  title?: string;
  tagline?: string;
  summary?: string;
  highlights?: string;
}

const EMPTY_PRODUCT_FORM: ProductFormState = {
  title: "",
  tagline: "",
  summary: "",
  iconKey: "shield-check",
  highlightsText: "",
  status: "PUBLISHED",
};

function parseLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function toProductPayload(state: ProductFormState) {
  return {
    kind: "product" as const,
    title: state.title,
    tagline: state.tagline,
    summary: state.summary,
    iconKey: state.iconKey,
    highlights: parseLines(state.highlightsText),
    status: state.status,
  };
}

export interface CmsProductsViewProps {
  readonly products: readonly ProductOverview[];
  readonly isLoadingData: boolean;
  readonly isMutating: boolean;
  readonly onCreateCatalogItem: (input: CreateCatalogItemInput, label: string) => Promise<boolean>;
  readonly onUpdateCatalogItem: (input: UpdateCatalogItemInput, label: string) => Promise<boolean>;
  readonly onDeleteCatalogItem: (input: DeleteCatalogItemInput, label: string) => Promise<boolean>;
  readonly onTogglePublicationStatus: (
    kind: "product" | "service" | "pricing",
    id: string,
    nextStatus: PublicationStatus,
    label: string,
  ) => Promise<boolean>;
}

export function CmsProductsView({
  products,
  isLoadingData,
  isMutating,
  onCreateCatalogItem,
  onUpdateCatalogItem,
  onDeleteCatalogItem,
  onTogglePublicationStatus,
}: CmsProductsViewProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductOverview | null>(null);
  const [formState, setFormState] = useState<ProductFormState>(EMPTY_PRODUCT_FORM);
  const [formErrors, setFormErrors] = useState<ProductFormErrors>({});
  const [deleteTarget, setDeleteTarget] = useState<ProductOverview | null>(null);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormState(EMPTY_PRODUCT_FORM);
    setFormErrors({});
    setDialogOpen(true);
  };

  const openEditModal = (product: ProductOverview) => {
    setEditingProduct(product);
    setFormState({
      title: product.title,
      tagline: product.tagline,
      summary: product.summary,
      iconKey: product.iconKey,
      highlightsText: product.highlights.join("\n"),
      status: product.status,
    });
    setFormErrors({});
    setDialogOpen(true);
  };

  const validateSingleField = (field: keyof ProductFormErrors, nextState: ProductFormState) => {
    const parsed = createProductOverviewInputSchema.safeParse(toProductPayload(nextState));
    if (parsed.success) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
      return;
    }
    const issue = parsed.error.issues.find((item) => item.path[0] === field);
    setFormErrors((prev) => ({ ...prev, [field]: issue?.message }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = createProductOverviewInputSchema.safeParse(toProductPayload(formState));
    if (!parsed.success) {
      const nextErrors: ProductFormErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "title" || key === "tagline" || key === "summary" || key === "highlights") {
          nextErrors[key] = issue.message;
        }
      }
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    const ok = editingProduct
      ? await onUpdateCatalogItem(
          {
            kind: "product",
            id: editingProduct.id,
            title: parsed.data.title,
            tagline: parsed.data.tagline,
            summary: parsed.data.summary,
            iconKey: parsed.data.iconKey,
            highlights: parsed.data.highlights,
            status: parsed.data.status,
          },
          `Modul "${parsed.data.title}"`,
        )
      : await onCreateCatalogItem(parsed.data, `Modul "${parsed.data.title}"`);

    if (ok) {
      setDialogOpen(false);
      setEditingProduct(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }
    const ok = await onDeleteCatalogItem(
      { kind: "product", id: deleteTarget.id },
      `Modul "${deleteTarget.title}"`,
    );
    if (ok) {
      setDeleteTarget(null);
    }
  };

  return (
    <Box className="min-w-0 space-y-4" data-testid="cms-products-panel">
      <Card>
        <CardHeader>
          <Flex direction="responsive" align="start" justify="between" gap="md">
            <Box className="space-y-1">
              <CardTitle>Manajemen Penjelasan Aplikasi Aksaventra</CardTitle>
              <CardDescription>
                Kelola pilar produk (CBT Proctoring, Portable Exam Engine, LMS Sync) yang tampil
                pada landing page promosi.
              </CardDescription>
            </Box>
            <Button
              onClick={openCreateModal}
              disabled={isMutating}
              data-testid="cms-add-product-btn"
            >
              <Plus className="size-4" aria-hidden="true" />
              Tambah Modul Produk
            </Button>
          </Flex>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Modul Aplikasi</TableHead>
                <TableHead>Poin Keunggulan</TableHead>
                <TableHead>Visibilitas Publik</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingData && products.length === 0 ? (
                <>
                  <TableRowSkeleton columns={4} />
                  <TableRowSkeleton columns={4} />
                  <TableRowSkeleton columns={4} />
                </>
              ) : products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center">
                    <Typography variant="muted">
                      Belum ada modul penjelasan aplikasi. Tambahkan modul pertama untuk ditampilkan
                      di halaman promosi.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                products.map((product) => {
                  const isPublished = product.status === "PUBLISHED";
                  return (
                    <TableRow key={product.id} data-testid={`cms-product-row-${product.id}`}>
                      <TableCell className="max-w-md">
                        <Flex direction="col" gap="xs">
                          <Typography variant="body" className="font-semibold text-foreground">
                            {product.title}
                          </Typography>
                          <Typography variant="caption" className="font-medium text-primary-text">
                            {product.tagline}
                          </Typography>
                          <Box className="line-clamp-2">
                            <RichTextContent content={product.summary} className="text-xs" />
                          </Box>
                        </Flex>
                      </TableCell>
                      <TableCell>
                        <Flex direction="col" gap="xs">
                          <Badge variant="outline" className="w-fit">
                            {product.highlights.length} poin fitur
                          </Badge>
                          <Typography variant="caption" className="line-clamp-1 max-w-xs">
                            {product.highlights[0]}
                          </Typography>
                        </Flex>
                      </TableCell>
                      <TableCell>
                        <Flex align="center" gap="sm">
                          <Switch
                            checked={isPublished}
                            disabled={isMutating}
                            aria-label={`Ubah status publikasi ${product.title}`}
                            data-testid={`cms-product-switch-${product.id}`}
                            onCheckedChange={(checked) => {
                              void onTogglePublicationStatus(
                                "product",
                                product.id,
                                checked ? "PUBLISHED" : "DRAFT",
                                `Modul "${product.title}"`,
                              );
                            }}
                          />
                          <Badge variant={isPublished ? "success" : "warning"}>
                            {product.status}
                          </Badge>
                        </Flex>
                      </TableCell>
                      <TableCell className="text-right">
                        <Flex align="center" justify="end" gap="xs">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isMutating}
                            onClick={() => openEditModal(product)}
                            data-testid={`cms-product-edit-${product.id}`}
                          >
                            <Pencil className="size-3.5" aria-hidden="true" />
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-destructive-subtle hover:text-destructive-subtle-foreground"
                            disabled={isMutating}
                            onClick={() => setDeleteTarget(product)}
                            data-testid={`cms-product-delete-${product.id}`}
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                            Hapus
                          </Button>
                        </Flex>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl" data-testid="cms-product-dialog">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? "Edit Penjelasan Aplikasi" : "Tambah Modul Aplikasi Aksaventra"}
            </DialogTitle>
            <DialogDescription>
              Perubahan berstatus PUBLISHED akan langsung terlihat oleh pengunjung sekolah di
              landing page.
            </DialogDescription>
          </DialogHeader>

          <Form onSubmit={(event) => void handleSubmit(event)} noValidate>
            <Input
              label="Judul Modul"
              placeholder="Contoh: CBT Proctoring & Anti-Cheat"
              required
              value={formState.title}
              error={formErrors.title}
              data-testid="cms-product-title"
              onChange={(event) => {
                const next = { ...formState, title: event.target.value };
                setFormState(next);
                if (formErrors.title) {
                  validateSingleField("title", next);
                }
              }}
              onBlur={() => validateSingleField("title", formState)}
            />

            <Input
              label="Tagline Singkat"
              placeholder="Contoh: Pengawasan ujian real-time tanpa instalasi rumit"
              required
              value={formState.tagline}
              error={formErrors.tagline}
              data-testid="cms-product-tagline"
              onChange={(event) => {
                const next = { ...formState, tagline: event.target.value };
                setFormState(next);
                if (formErrors.tagline) {
                  validateSingleField("tagline", next);
                }
              }}
              onBlur={() => validateSingleField("tagline", formState)}
            />

            <Grid cols={2} gap="sm">
              <Select
                label="Ikon Modul"
                value={formState.iconKey}
                data-testid="cms-product-icon"
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    iconKey: event.target.value as ProductIconKey,
                  }))
                }
              >
                {PRODUCT_ICON_KEYS.map((key) => (
                  <SelectOption key={key} value={key}>
                    {ICON_KEY_LABELS[key]}
                  </SelectOption>
                ))}
              </Select>

              <Select
                label="Status Publikasi"
                value={formState.status}
                data-testid="cms-product-status"
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    status: event.target.value as PublicationStatus,
                  }))
                }
              >
                {PUBLICATION_STATUSES.map((status) => (
                  <SelectOption key={status} value={status}>
                    {status === "PUBLISHED" ? "PUBLISHED (Tayang Publik)" : "DRAFT (Disembunyikan)"}
                  </SelectOption>
                ))}
              </Select>
            </Grid>

            <RichTextEditor
              label="Ringkasan Penjelasan (Rich Text)"
              placeholder="Jelaskan manfaat utama modul ini bagi operasional ujian sekolah..."
              required
              minRows={4}
              value={formState.summary}
              error={formErrors.summary}
              helperText="Mendukung format **tebal**, *miring*, subjudul, daftar poin, dan tautan aman."
              testId="cms-product-summary"
              onChange={(nextValue) => {
                const next = { ...formState, summary: nextValue };
                setFormState(next);
                if (formErrors.summary) {
                  validateSingleField("summary", next);
                }
              }}
            />

            <Textarea
              label="Poin Keunggulan (Satu Poin per Baris)"
              placeholder={
                "Kunci tab browser & deteksi perpindahan aplikasi\nRekap status peserta real-time\nLog insiden ujian terstruktur"
              }
              required
              rows={4}
              value={formState.highlightsText}
              error={formErrors.highlights}
              helperText="Tulis minimal 1 poin keunggulan (maksimal 12 poin), pisahkan dengan baris baru."
              data-testid="cms-product-highlights"
              onChange={(event) => {
                const next = { ...formState, highlightsText: event.target.value };
                setFormState(next);
                if (formErrors.highlights) {
                  validateSingleField("highlights", next);
                }
              }}
              onBlur={() => validateSingleField("highlights", formState)}
            />

            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={isMutating}>
                Batal
              </Button>
              <Button type="submit" disabled={isMutating} data-testid="cms-product-submit">
                {isMutating
                  ? "Menyimpan..."
                  : editingProduct
                    ? "Simpan Perubahan"
                    : "Tambahkan Modul"}
              </Button>
            </DialogFooter>
          </Form>
        </DialogContent>
      </Dialog>

      <CmsDeleteDialog
        open={Boolean(deleteTarget)}
        title="Hapus Modul Produk"
        itemLabel={deleteTarget?.title ?? ""}
        isDeleting={isMutating}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
          }
        }}
        onConfirm={handleConfirmDelete}
      />
    </Box>
  );
}
