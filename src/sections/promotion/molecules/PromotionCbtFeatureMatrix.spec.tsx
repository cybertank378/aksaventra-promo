import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CBT_CORE_FEATURE_PILLARS } from "@/sections/promotion/atoms/PromotionCbtFeaturesData";
import { PromotionCbtFeatureMatrix } from "@/sections/promotion/molecules/PromotionCbtFeatureMatrix";

describe("PromotionCbtFeatureMatrix", () => {
  afterEach(() => {
    cleanup();
  });
  it("memuat seluruh 7 pilar fitur utama Aksaventra CBT dan sub-kontrol proctoring", () => {
    expect(CBT_CORE_FEATURE_PILLARS).toHaveLength(7);

    render(<PromotionCbtFeatureMatrix />);

    expect(screen.getByTestId("cbt-capabilities-section")).toBeInTheDocument();
    expect(screen.getByText("Dokumentasi 7 Fitur Utama Aksaventra CBT")).toBeInTheDocument();
    expect(screen.getByText("Manajemen Ujian & Penjadwalan")).toBeInTheDocument();
    expect(screen.getByText("Bank Soal & Impor Dokumen")).toBeInTheDocument();
    expect(
      screen.getByText("Pelaksanaan Ujian Siswa (Tahan Gangguan Jaringan)"),
    ).toBeInTheDocument();
    expect(screen.getByText("Pengawasan Real-Time (Proctoring) & Keamanan")).toBeInTheDocument();
    expect(screen.getByText("Manajemen Data Master, Ruangan & Kartu Ujian")).toBeInTheDocument();
    expect(
      screen.getByText("Rekapitulasi Nilai, Pengumuman & Integrasi Moodle"),
    ).toBeInTheDocument();
    expect(screen.getByText("Infrastruktur, Database & Performa")).toBeInTheDocument();
    expect(screen.getByText("Memaksa pengumpulan jawaban (force submit)")).toBeInTheDocument();
  });

  it("memfilter tampilan berdasarkan pilar fitur yang dipilih", () => {
    render(<PromotionCbtFeatureMatrix />);

    fireEvent.click(screen.getByTestId("cbt-filter-proctoring-keamanan"));
    expect(screen.getByTestId("cbt-pillar-card-proctoring-keamanan")).toBeInTheDocument();
    expect(screen.queryByTestId("cbt-pillar-card-manajemen-ujian")).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("cbt-filter-all"));
    expect(screen.getByTestId("cbt-pillar-card-manajemen-ujian")).toBeInTheDocument();
    expect(screen.getByTestId("cbt-pillar-card-infrastruktur-performa")).toBeInTheDocument();
  });
});
