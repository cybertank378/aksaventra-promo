"use client";

import { Pencil, Plus, Star, Trash2 } from "lucide-react";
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
import { Label } from "@/components/ui/label";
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
import type { PricingPlan } from "@/modules/catalog/domain/entities/CatalogEntity";
import {
  BILLING_CYCLE_LABELS,
  BILLING_CYCLES,
  type BillingCycle,
  PUBLICATION_STATUSES,
  type PublicationStatus,
} from "@/modules/catalog/domain/value-objects/CatalogCode";
import {
  type CreateCatalogItemInput,
  createPricingPlanInputSchema,
  type DeleteCatalogItemInput,
  type UpdateCatalogItemInput,
} from "@/modules/catalog/infrastructure/validators/catalog.validator";
import { CmsDeleteDialog } from "@/sections/cms/molecules/CmsDetailCard";

interface PricingFormState {
  name: string;
  schoolTarget: string;
  description: string;
  priceAmountText: string;
  billingCycle: BillingCycle;
  featuresText: string;
  isPopular: boolean;
  status: PublicationStatus;
}

interface PricingFormErrors {
  name?: string;
  schoolTarget?: string;
  description?: string;
  priceAmount?: string;
  features?: string;
}

const EMPTY_PRICING_FORM: PricingFormState = {
  name: "",
  schoolTarget: "",
  description: "",
  priceAmountText: "",
  billingCycle: "TAHUNAN",
  featuresText: "",
  isPopular: false,
  status: "PUBLISHED",
};

function parseLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function parsePriceAmount(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return Number.NaN;
  }
  return Number(trimmed);
}

function toPricingPayload(state: PricingFormState) {
  return {
    kind: "pricing" as const,
    name: state.name,
    schoolTarget: state.schoolTarget,
    description: state.description,
    priceAmount: parsePriceAmount(state.priceAmountText),
    currency: "IDR" as const,
    billingCycle: state.billingCycle,
    features: parseLines(state.featuresText),
    isPopular: state.isPopular,
    status: state.status,
  };
}

export interface CmsPricingViewProps {
  readonly plans: readonly PricingPlan[];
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

export function CmsPricingView({
  plans,
  isLoadingData,
  isMutating,
  onCreateCatalogItem,
  onUpdateCatalogItem,
  onDeleteCatalogItem,
  onTogglePublicationStatus,
}: CmsPricingViewProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PricingPlan | null>(null);
  const [formState, setFormState] = useState<PricingFormState>(EMPTY_PRICING_FORM);
  const [formErrors, setFormErrors] = useState<PricingFormErrors>({});
  const [deleteTarget, setDeleteTarget] = useState<PricingPlan | null>(null);

  const openCreateModal = () => {
    setEditingPlan(null);
    setFormState(EMPTY_PRICING_FORM);
    setFormErrors({});
    setDialogOpen(true);
  };

  const openEditModal = (plan: PricingPlan) => {
    setEditingPlan(plan);
    setFormState({
      name: plan.name,
      schoolTarget: plan.schoolTarget,
      description: plan.description,
      priceAmountText: String(plan.price.amount),
      billingCycle: plan.billingCycle,
      featuresText: plan.features.join("\n"),
      isPopular: plan.isPopular,
      status: plan.status,
    });
    setFormErrors({});
    setDialogOpen(true);
  };

  const validateSingleField = (field: keyof PricingFormErrors, nextState: PricingFormState) => {
    const parsed = createPricingPlanInputSchema.safeParse(toPricingPayload(nextState));
    if (parsed.success) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
      return;
    }
    const issue = parsed.error.issues.find((item) => item.path[0] === field);
    setFormErrors((prev) => ({ ...prev, [field]: issue?.message }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = createPricingPlanInputSchema.safeParse(toPricingPayload(formState));
    if (!parsed.success) {
      const nextErrors: PricingFormErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          key === "name" ||
          key === "schoolTarget" ||
          key === "description" ||
          key === "priceAmount" ||
          key === "features"
        ) {
          nextErrors[key] = issue.message;
        }
      }
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    const ok = editingPlan
      ? await onUpdateCatalogItem(
          {
            kind: "pricing",
            id: editingPlan.id,
            name: parsed.data.name,
            schoolTarget: parsed.data.schoolTarget,
            description: parsed.data.description,
            priceAmount: parsed.data.priceAmount,
            currency: parsed.data.currency,
            billingCycle: parsed.data.billingCycle,
            features: parsed.data.features,
            isPopular: parsed.data.isPopular,
            status: parsed.data.status,
          },
          `Paket "${parsed.data.name}"`,
        )
      : await onCreateCatalogItem(parsed.data, `Paket "${parsed.data.name}"`);

    if (ok) {
      setDialogOpen(false);
      setEditingPlan(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }
    const ok = await onDeleteCatalogItem(
      { kind: "pricing", id: deleteTarget.id },
      `Paket "${deleteTarget.name}"`,
    );
    if (ok) {
      setDeleteTarget(null);
    }
  };

  return (
    <Box className="min-w-0 space-y-4" data-testid="cms-pricing-panel">
      <Card>
        <CardHeader>
          <Flex direction="responsive" align="start" justify="between" gap="md">
            <Box className="space-y-1">
              <CardTitle>Manajemen Paket Harga Sekolah</CardTitle>
              <CardDescription>
                Atur skema langganan, daftar benefit fitur, dan lencana Rekomendasi pada tabel
                perbandingan harga publik.
              </CardDescription>
            </Box>
            <Button
              onClick={openCreateModal}
              disabled={isMutating}
              data-testid="cms-add-pricing-btn"
            >
              <Plus className="size-4" aria-hidden="true" />
              Tambah Paket Harga
            </Button>
          </Flex>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Paket &amp; Target</TableHead>
                <TableHead>Harga &amp; Siklus</TableHead>
                <TableHead>Benefit</TableHead>
                <TableHead>Status Publikasi</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingData && plans.length === 0 ? (
                <>
                  <TableRowSkeleton columns={5} />
                  <TableRowSkeleton columns={5} />
                  <TableRowSkeleton columns={5} />
                </>
              ) : plans.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center">
                    <Typography variant="muted">
                      Belum ada paket harga terdaftar. Tambahkan paket untuk mempublikasikan tabel
                      harga di landing page.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                plans.map((plan) => {
                  const isPublished = plan.status === "PUBLISHED";
                  return (
                    <TableRow key={plan.id} data-testid={`cms-pricing-row-${plan.id}`}>
                      <TableCell className="max-w-sm">
                        <Flex direction="col" gap="xs">
                          <Flex align="center" gap="xs" wrap="wrap">
                            <Typography variant="body" className="font-semibold text-foreground">
                              {plan.name}
                            </Typography>
                            {plan.isPopular ? (
                              <Badge variant="default">
                                <Star className="size-3" aria-hidden="true" />
                                Recommended
                              </Badge>
                            ) : null}
                          </Flex>
                          <Typography variant="caption" className="font-medium text-primary-text">
                            {plan.schoolTarget}
                          </Typography>
                          <Box className="line-clamp-1">
                            <RichTextContent content={plan.description} className="text-xs" />
                          </Box>
                        </Flex>
                      </TableCell>
                      <TableCell>
                        <Flex direction="col" gap="xs">
                          <Typography
                            variant="body"
                            className="font-semibold tabular-nums text-foreground"
                          >
                            {plan.billingCycle === "CUSTOM" ? "Hubungi Tim" : plan.price.format()}
                          </Typography>
                          <Typography variant="caption">
                            {BILLING_CYCLE_LABELS[plan.billingCycle]}
                          </Typography>
                        </Flex>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{plan.features.length} fitur</Badge>
                      </TableCell>
                      <TableCell>
                        <Flex align="center" gap="sm">
                          <Switch
                            checked={isPublished}
                            disabled={isMutating}
                            aria-label={`Ubah status publikasi ${plan.name}`}
                            data-testid={`cms-pricing-switch-${plan.id}`}
                            onCheckedChange={(checked) => {
                              void onTogglePublicationStatus(
                                "pricing",
                                plan.id,
                                checked ? "PUBLISHED" : "DRAFT",
                                `Paket "${plan.name}"`,
                              );
                            }}
                          />
                          <Badge variant={isPublished ? "success" : "warning"}>{plan.status}</Badge>
                        </Flex>
                      </TableCell>
                      <TableCell className="text-right">
                        <Flex align="center" justify="end" gap="xs">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isMutating}
                            onClick={() => openEditModal(plan)}
                            data-testid={`cms-pricing-edit-${plan.id}`}
                          >
                            <Pencil className="size-3.5" aria-hidden="true" />
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-destructive-subtle hover:text-destructive-subtle-foreground"
                            disabled={isMutating}
                            onClick={() => setDeleteTarget(plan)}
                            data-testid={`cms-pricing-delete-${plan.id}`}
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
        <DialogContent className="max-w-2xl" data-testid="cms-pricing-dialog">
          <DialogHeader>
            <DialogTitle>
              {editingPlan ? "Edit Paket Harga" : "Tambah Paket Harga Sekolah"}
            </DialogTitle>
            <DialogDescription>
              Gunakan 0 untuk paket Uji Coba (TRIAL) atau paket Penawaran Khusus (CUSTOM).
            </DialogDescription>
          </DialogHeader>

          <Form onSubmit={(event) => void handleSubmit(event)} noValidate>
            <Grid cols={2} gap="sm">
              <Input
                label="Nama Paket"
                placeholder="Contoh: Pro Sekolah"
                required
                value={formState.name}
                error={formErrors.name}
                data-testid="cms-pricing-name"
                onChange={(event) => {
                  const next = { ...formState, name: event.target.value };
                  setFormState(next);
                  if (formErrors.name) {
                    validateSingleField("name", next);
                  }
                }}
                onBlur={() => validateSingleField("name", formState)}
              />

              <Input
                label="Target Sekolah"
                placeholder="Contoh: 300 – 1.500 Siswa Aktif"
                required
                value={formState.schoolTarget}
                error={formErrors.schoolTarget}
                data-testid="cms-pricing-target"
                onChange={(event) => {
                  const next = { ...formState, schoolTarget: event.target.value };
                  setFormState(next);
                  if (formErrors.schoolTarget) {
                    validateSingleField("schoolTarget", next);
                  }
                }}
                onBlur={() => validateSingleField("schoolTarget", formState)}
              />
            </Grid>

            <Grid cols={2} gap="sm">
              <Input
                type="number"
                min={0}
                step={100000}
                label="Nominal Harga (IDR)"
                placeholder="6500000"
                required
                value={formState.priceAmountText}
                error={formErrors.priceAmount}
                data-testid="cms-pricing-price"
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
                label="Siklus Penagihan"
                required
                value={formState.billingCycle}
                data-testid="cms-pricing-cycle"
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    billingCycle: event.target.value as BillingCycle,
                  }))
                }
              >
                {BILLING_CYCLES.map((cycle) => (
                  <SelectOption key={cycle} value={cycle}>
                    {cycle} ({BILLING_CYCLE_LABELS[cycle]})
                  </SelectOption>
                ))}
              </Select>
            </Grid>

            <RichTextEditor
              label="Deskripsi Paket (Rich Text)"
              placeholder="Ringkasan kecocokan paket untuk kebutuhan ujian sekolah..."
              required
              minRows={3}
              value={formState.description}
              error={formErrors.description}
              helperText="Mendukung format **tebal**, *miring*, subjudul, daftar poin, dan tautan aman."
              testId="cms-pricing-description"
              onChange={(nextValue) => {
                const next = { ...formState, description: nextValue };
                setFormState(next);
                if (formErrors.description) {
                  validateSingleField("description", next);
                }
              }}
            />

            <Textarea
              label="Daftar Benefit Fitur (Satu Fitur per Baris)"
              placeholder={
                "CBT Proctoring tanpa batas sesi\nPortable Exam Engine lokal LAN\nDukungan prioritas saat PAS/PAT"
              }
              required
              rows={4}
              value={formState.featuresText}
              error={formErrors.features}
              helperText="Minimal 1 benefit fitur (maksimal 12 fitur), pisahkan dengan baris baru."
              data-testid="cms-pricing-features"
              onChange={(event) => {
                const next = { ...formState, featuresText: event.target.value };
                setFormState(next);
                if (formErrors.features) {
                  validateSingleField("features", next);
                }
              }}
              onBlur={() => validateSingleField("features", formState)}
            />

            <Grid cols={2} gap="sm" align="center">
              <Flex
                align="center"
                justify="between"
                gap="sm"
                className="rounded-lg border border-border bg-muted/40 px-3.5 py-2.5"
              >
                <Box>
                  <Label htmlFor="cms-pricing-popular-switch">Recommended Badge</Label>
                  <Typography variant="caption" className="block">
                    Sorot paket ini di landing page
                  </Typography>
                </Box>
                <Switch
                  id="cms-pricing-popular-switch"
                  checked={formState.isPopular}
                  data-testid="cms-pricing-popular"
                  onCheckedChange={(checked) =>
                    setFormState((prev) => ({ ...prev, isPopular: checked }))
                  }
                />
              </Flex>

              <Select
                label="Status Publikasi"
                value={formState.status}
                data-testid="cms-pricing-status"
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

            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={isMutating}>
                Batal
              </Button>
              <Button type="submit" disabled={isMutating} data-testid="cms-pricing-submit">
                {isMutating ? "Menyimpan..." : editingPlan ? "Simpan Perubahan" : "Tambahkan Paket"}
              </Button>
            </DialogFooter>
          </Form>
        </DialogContent>
      </Dialog>

      <CmsDeleteDialog
        open={Boolean(deleteTarget)}
        title="Hapus Paket Harga"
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
