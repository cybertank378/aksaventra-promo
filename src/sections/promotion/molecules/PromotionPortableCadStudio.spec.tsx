import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  PORTABLE_CAD_DIMENSIONS,
  PORTABLE_CAD_POVS,
  PORTABLE_CAD_SPECS,
} from "@/sections/promotion/atoms/PromotionCadSpecs";
import { PromotionPortableCadStudio } from "@/sections/promotion/molecules/PromotionPortableCadStudio";

describe("Portable Exam Engine 3D CAD Studio", () => {
  it("memiliki spesifikasi enclosure dan 4 POV CAD yang lengkap", () => {
    expect(PORTABLE_CAD_DIMENSIONS.widthMm).toBe(240);
    expect(PORTABLE_CAD_DIMENSIONS.depthMm).toBe(175);
    expect(PORTABLE_CAD_DIMENSIONS.heightMm).toBe(42);
    expect(PORTABLE_CAD_POVS).toHaveLength(4);
    expect(Object.keys(PORTABLE_CAD_SPECS)).toHaveLength(11);
    expect(PORTABLE_CAD_SPECS.mikrotik.title).toContain("MikroTik hEX S");
    expect(PORTABLE_CAD_SPECS.ruijie.title).toContain("Ruijie");
  });

  it("merender fallback WebGL secara aman di jsdom dan mendukung inspeksi cepat komponen", () => {
    render(<PromotionPortableCadStudio />);

    expect(screen.getByTestId("portable-cad-studio")).toBeInTheDocument();
    expect(screen.getByText(/Dimensi: 240 × 175 × 42 mm/i)).toBeInTheDocument();
    expect(screen.getByText(/Mode WebGL 3D Tidak Tersedia/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "MikroTik hEX S" }));
    const inspector = screen.getByTestId("cad-inspector-card");
    expect(inspector).toHaveTextContent("MikroTik hEX S (E60iUGS)");
    expect(inspector).toHaveTextContent("10.10.0.1/22");

    fireEvent.click(screen.getByRole("button", { name: "Tutup inspektor komponen" }));
    expect(screen.queryByTestId("cad-inspector-card")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "100% Explode" }));
    expect(screen.getByText("100%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "0% Rakit" }));
    expect(screen.getByText("0%")).toBeInTheDocument();
  });
});
