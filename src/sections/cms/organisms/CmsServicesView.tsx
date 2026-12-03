"use client";

import { Pencil, Plus, Search, Trash2 } from "lucide-react";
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
import { Typography } from "@/components/ui/typography";
import type { SchoolService } from "@/modules/catalog/domain/entities/CatalogEntity";
import {
  PUBLICATION_STATUSES,
  type PublicationStatus,
  SCHOOL_SERVICE_CATEGORIES,
  SCHOOL_SERVICE_CATEGORY_LABELS,
  type SchoolServiceCategory,
} from "@/modules/catalog/domain/value-objects/CatalogCode";
import {
  type CreateCatalogItemInput,
  createSchoolServiceInputSchema,
  type DeleteCatalogItemInput,
  type UpdateCatalogItemInput,
} from "@/modules/catalog/infrastructure/validators/catalog.validator";
import { CmsDeleteDialog } from "@/sections/cms/molecules/CmsDetailCard";

interface ServiceFormState {
  name: string;
  category: SchoolServiceCategory;
  estimatedDuration: string;
  priceAmountText: string;
  shortDescription: string;
  status: PublicationStatus;
}

interface ServiceFormErrors {
  name?: string;
  category?: string;
  estimatedDuration?: string;
  priceAmount?: string;
  shortDescription?: string;
}

const EMPTY_SERVICE_FORM: ServiceFormState = {
  name: "",
  category: "INSTALASI_SERVER",
  estimatedDuration: "",
  priceAmountText: "",
  shortDescription: "",
  status: "PUBLISHED",
};

function parsePriceAmount(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return Number.NaN;
  }
  return Number(trimmed);
}

function toServicePayload(state: ServiceFormState) {
  return {
    kind: "service" as const,
    name: state.name,
    category: state.category,
    estimatedDuration: state.estimatedDuration,
    priceAmount: parsePriceAmount(state.priceAmountText),
    currency: "IDR" as const,
    shortDescription: state.shortDescription,
    status: state.status,
  };
}

export interface CmsServicesViewProps {
  readonly services: readonly SchoolService[];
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

export function CmsServicesView({
  services,
  isLoadingData,
  isMutating,
  onCreateCatalogItem,
  onUpdateCatalogItem,
  onDeleteCatalogItem,
  onTogglePublicationStatus,
}: CmsServicesViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | SchoolServiceCategory>("ALL");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<SchoolService | null>(null);
  const [formState, setFormState] = useState<ServiceFormState>(EMPTY_SERVICE_FORM);
  const [formErrors, setFormErrors] = useState<ServiceFormErrors>({});
  const [deleteTarget, setDeleteTarget] = useState<SchoolService | null>(null);

  const filteredServices = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    return services.filter((service) => {
      const matchesCategory = categoryFilter === "ALL" || service.category === categoryFilter;
      const matchesKeyword =
        keyword.length === 0 ||
        service.name.toLowerCase().includes(keyword) ||
        service.shortDescription.toLowerCase().includes(keyword) ||
        service.estimatedDuration.toLowerCase().includes(keyword);
      return matchesCategory && matchesKeyword;
    });
  }, [categoryFilter, searchQuery, services]);

  const openCreateModal = () => {
    setEditingService(null);
    setFormState(EMPTY_SERVICE_FORM);
    setFormErrors({});
    setDialogOpen(true);
  };

  const openEditModal = (service: SchoolService) => {
    setEditingService(service);
    setFormState({
      name: service.name,
      category: service.category,
      estimatedDuration: service.estimatedDuration,
      priceAmountText: String(service.price.amount),
      shortDescription: service.shortDescription,
      status: service.status,
    });
    setFormErrors({});
    setDialogOpen(true);
  };

  const validateSingleField = (field: keyof ServiceFormErrors, nextState: ServiceFormState) => {
    const parsed = createSchoolServiceInputSchema.safeParse(toServicePayload(nextState));
    if (parsed.success) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
      return;
    }
    const issue = parsed.error.issues.find((item) => item.path[0] === field);
    setFormErrors((prev) => ({ ...prev, [field]: issue?.message }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = createSchoolServiceInputSchema.safeParse(toServicePayload(formState));
    if (!parsed.success) {
      const nextErrors: ServiceFormErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          key === "name" ||
          key === "category" ||
          key === "estimatedDuration" ||
          key === "priceAmount" ||
          key === "shortDescription"
        ) {
          nextErrors[key] = issue.message;
        }
      }
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    const ok = editingService
      ? await onUpdateCatalogItem(
          {
            kind: "service",
            id: editingService.id,
            name: parsed.data.name,
            category: parsed.data.category,
            estimatedDuration: parsed.data.estimatedDuration,
            priceAmount: parsed.data.priceAmount,
            currency: parsed.data.currency,
            shortDescription: parsed.data.shortDescription,
            status: parsed.data.status,
          },
          `Jasa "${parsed.data.name}"`,
        )
      : await onCreateCatalogItem(parsed.data, `Jasa "${parsed.data.name}"`);

    if (ok) {
      setDialogOpen(false);
      setEditingService(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }
    const ok = await onDeleteCatalogItem(
      { kind: "service", id: deleteTarget.id },
      `Jasa "${deleteTarget.name}"`,
    );
    if (ok) {
      setDeleteTarget(null);
    }
  };

  return (
    <Box className="min-w-0 space-y-4" data-testid="cms-services-panel">
      <Card>
        <CardHeader>
          <Flex direction="responsive" align="start" justify="between" gap="md">
            <Box className="space-y-1">
              <CardTitle>Manajemen Katalog Jasa Sekolah</CardTitle>
              <CardDescription>
                Tambahkan layanan sekolah, ubah tarif, atau gunakan Quick Toggle untuk
                menyembunyikan (DRAFT) dan menayangkan (PUBLISHED) secara langsung.
              </CardDescription>
            </Box>
            <Button
              onClick={openCreateModal}
              disabled={isMutating}
              data-testid="cms-add-service-btn"
            >
              <Plus className="size-4" aria-hidden="true" />
              Tambah Jasa Sekolah
            </Button>
          </Flex>
        </CardHeader>
        <CardContent className="space-y-4">
          <Grid cols={2} gap="sm">
            <Flex align="center" gap="sm" className="relative">
              <Search
                className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                aria-label="Cari jasa sekolah"
                placeholder="Cari nama jasa, deskripsi, atau durasi..."
                className="pl-9"
                value={searchQuery}
                data-testid="cms-service-search"
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </Flex>
            <Select
              aria-label="Filter kategori jasa sekolah"
              value={categoryFilter}
              data-testid="cms-service-category-filter"
              onChange={(event) =>
                setCategoryFilter(event.target.value as "ALL" | SchoolServiceCategory)
              }
            >
              <SelectOption value="ALL">Semua Kategori Jasa ({services.length})</SelectOption>
              {SCHOOL_SERVICE_CATEGORIES.map((category) => (
                <SelectOption key={category} value={category}>
                  {SCHOOL_SERVICE_CATEGORY_LABELS[category]}
                </SelectOption>
              ))}
            </Select>
          </Grid>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Layanan</TableHead>
                <TableHead>Kategori &amp; Durasi</TableHead>
                <TableHead>Tarif (IDR)</TableHead>
                <TableHead>Quick Toggle</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingData && services.length === 0 ? (
                <>
                  <TableRowSkeleton columns={5} />
                  <TableRowSkeleton columns={5} />
                  <TableRowSkeleton columns={5} />
                </>
              ) : filteredServices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center">
                    <Typography variant="muted">
                      Tidak ada jasa sekolah yang cocok dengan filter pencarian Anda.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredServices.map((service) => {
                  const isPublished = service.status === "PUBLISHED";
                  return (
                    <TableRow key={service.id} data-testid={`cms-service-row-${service.id}`}>
                      <TableCell className="max-w-md">
                        <Flex direction="col" gap="xs">
                          <Typography variant="body" className="font-semibold text-foreground">
                            {service.name}
                          </Typography>
                          <Box className="line-clamp-2">
                            <RichTextContent
                              content={service.shortDescription}
                              className="text-xs"
                            />
                          </Box>
                        </Flex>
                      </TableCell>
                      <TableCell>
                        <Flex direction="col" gap="xs">
                          <Badge variant="secondary" className="w-fit">
                            {SCHOOL_SERVICE_CATEGORY_LABELS[service.category]}
                          </Badge>
                          <Typography variant="caption">{service.estimatedDuration}</Typography>
                        </Flex>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body"
                          className="font-semibold tabular-nums text-foreground"
                        >
                          {service.price.format()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Flex align="center" gap="sm">
                          <Switch
                            checked={isPublished}
                            disabled={isMutating}
                            aria-label={`Ubah status publikasi ${service.name}`}
                            data-testid={`cms-service-switch-${service.id}`}
                            onCheckedChange={(checked) => {
                              void onTogglePublicationStatus(
                                "service",
                                service.id,
                                checked ? "PUBLISHED" : "DRAFT",
                                `Jasa "${service.name}"`,
                              );
                            }}
                          />
                          <Badge variant={isPublished ? "success" : "warning"}>
                            {service.status}
                          </Badge>
                        </Flex>
                      </TableCell>
                      <TableCell className="text-right">
                        <Flex align="center" justify="end" gap="xs">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isMutating}
                            onClick={() => openEditModal(service)}
                            data-testid={`cms-service-edit-${service.id}`}
                          >
                            <Pencil className="size-3.5" aria-hidden="true" />
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-destructive-subtle hover:text-destructive-subtle-foreground"
                            disabled={isMutating}
                            onClick={() => setDeleteTarget(service)}
                            data-testid={`cms-service-delete-${service.id}`}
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
        <DialogContent className="max-w-2xl" data-testid="cms-service-dialog">
          <DialogHeader>
            <DialogTitle>
              {editingService ? "Edit Jasa Sekolah" : "Tambah Jasa Sekolah Baru"}
            </DialogTitle>
            <DialogDescription>
              Isi detail layanan profesional Aksaventra untuk sekolah. Nominal harga harus bilangan
              bulat Rupiah non-negatif.
            </DialogDescription>
          </DialogHeader>

          <Form onSubmit={(event) => void handleSubmit(event)} noValidate>
            <Input
              label="Nama Jasa Sekolah"
              placeholder="Contoh: Jasa Pendampingan Asesmen Nasional"
              required
              value={formState.name}
              error={formErrors.name}
              data-testid="cms-service-name"
              onChange={(event) => {
                const next = { ...formState, name: event.target.value };
                setFormState(next);
                if (formErrors.name) {
                  validateSingleField("name", next);
                }
              }}
              onBlur={() => validateSingleField("name", formState)}
            />

            <Grid cols={2} gap="sm">
              <Select
                label="Kategori Jasa"
                required
                value={formState.category}
                error={formErrors.category}
                data-testid="cms-service-category"
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    category: event.target.value as SchoolServiceCategory,
                  }))
                }
              >
                {SCHOOL_SERVICE_CATEGORIES.map((category) => (
                  <SelectOption key={category} value={category}>
                    {SCHOOL_SERVICE_CATEGORY_LABELS[category]}
                  </SelectOption>
                ))}
              </Select>

              <Input
                label="Estimasi Durasi"
                placeholder="Contoh: 2 Hari Kerja"
                required
                value={formState.estimatedDuration}
                error={formErrors.estimatedDuration}
                data-testid="cms-service-duration"
                onChange={(event) => {
                  const next = { ...formState, estimatedDuration: event.target.value };
                  setFormState(next);
                  if (formErrors.estimatedDuration) {
                    validateSingleField("estimatedDuration", next);
                  }
                }}
                onBlur={() => validateSingleField("estimatedDuration", formState)}
              />
            </Grid>

            <Grid cols={2} gap="sm">
              <Input
                type="number"
                min={0}
                step={50000}
                label="Nominal Harga (IDR)"
                placeholder="1200000"
                required
                value={formState.priceAmountText}
                error={formErrors.priceAmount}
                helperText="Masukkan angka bulat tanpa titik/koma, contoh: 1200000"
                data-testid="cms-service-price"
                onChange={(event) => {
                  const next = { ...formState, priceAmountText: event.target.value };
                  setFormState(next);
                  if (formErrors.priceAmount) {
                    validateSingleField("priceAmount", next);
                  }
                }}
                onBlur={() => validateSingleField("priceAmount", formState)}
              />

              <Select
                label="Status Publikasi"
                required
                value={formState.status}
                data-testid="cms-service-status"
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
              label="Deskripsi Layanan (Rich Text)"
              placeholder="Jelaskan ruang lingkup pendampingan, deliverable, dan dukungan teknis bagi sekolah..."
              required
              minRows={4}
              value={formState.shortDescription}
              error={formErrors.shortDescription}
              helperText="Mendukung format **tebal**, *miring*, subjudul, daftar poin, dan tautan aman."
              testId="cms-service-description"
              onChange={(nextValue) => {
                const next = { ...formState, shortDescription: nextValue };
                setFormState(next);
                if (formErrors.shortDescription) {
                  validateSingleField("shortDescription", next);
                }
              }}
            />

            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={isMutating}>
                Batal
              </Button>
              <Button type="submit" disabled={isMutating} data-testid="cms-service-submit">
                {isMutating
                  ? "Menyimpan..."
                  : editingService
                    ? "Simpan Perubahan"
                    : "Tambahkan Jasa"}
              </Button>
            </DialogFooter>
          </Form>
        </DialogContent>
      </Dialog>

      <CmsDeleteDialog
        open={Boolean(deleteTarget)}
        title="Hapus Jasa Sekolah"
        itemLabel={deleteTarget?.name ?? ""}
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
