export interface TermsSectionClause {
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[];
}

export const AKSAVENTRA_TERMS_TITLE = "Syarat & Ketentuan Layanan Portal Aksaventra";
export const AKSAVENTRA_TERMS_UPDATED = "Terakhir diperbarui: Desember 2026";

export const AKSAVENTRA_TERMS_CLAUSES: readonly TermsSectionClause[] = [
  {
    heading: "1. Kelayakan & Akun Resmi Sekolah",
    paragraphs: [
      "Portal Pelanggan Aksaventra disediakan bagi perwakilan resmi satuan pendidikan (Kepala Sekolah, Wakasek Kurikulum, Operator Lab, Bendahara, atau Pengurus Yayasan) untuk mengajukan demo produk dan kerja sama implementasi.",
    ],
    bullets: [
      "Data nama instansi, narahubung, email, dan nomor WhatsApp wajib akurat agar tim teknis dapat menjadwalkan simulasi.",
      "Pemilik akun bertanggung jawab menjaga kerahasiaan kata sandi dan tidak membagikan sesi aktif kepada pihak tidak berwenang.",
    ],
  },
  {
    heading: "2. Pengajuan Demo & Proposal Kerja Sama (RAB BOS)",
    paragraphs: [
      "Setiap pengajuan demo aplikasi maupun proposal pengadaan melalui portal bersifat permintaan resmi konsultasi dan tidak menimbulkan kewajiban pembayaran sebelum dokumen penawaran disetujui oleh pihak sekolah.",
    ],
    bullets: [
      "Tim Aksaventra memproses permintaan maksimal 1x24 jam kerja sesuai jadwal dan kapasitas pilihan instansi.",
      "Estimasi biaya paket Cloud VPS, Mini PC Local Hybrid, dan jasa pendampingan dapat disesuaikan dengan jumlah siswa serta kebutuhan laboratorium sekolah.",
    ],
  },
  {
    heading: "3. Perlindungan Data & Keamanan Informasi",
    paragraphs: [
      "Aksaventra menerapkan kontrol keamanan mengacu pada ISO/IEC 27001 Annex A.5.15, A.8.5, dan A.8.28 untuk melindungi kredensial serta riwayat komunikasi setiap sekolah.",
    ],
    bullets: [
      "Kata sandi akun dienkripsi satu arah menggunakan algoritma Argon2id dan sesi diverifikasi dengan cookie HttpOnly bertanda tangan kriptografis.",
      "Data pengajuan tiap sekolah terisolasi secara ketat dan tidak dibagikan kepada pihak ketiga di luar keperluan implementasi layanan Aksaventra.",
    ],
  },
  {
    heading: "4. Dukungan & Perubahan Ketentuan",
    paragraphs: [
      "Aksaventra berhak memperbarui ketentuan layanan sewaktu-waktu guna meningkatkan keandalan sistem dan kepatuhan regulasi pendidikan nasional. Pertanyaan terkait akun atau penghapusan data dapat disampaikan melalui tim dukungan resmi Aksaventra.",
    ],
  },
];
