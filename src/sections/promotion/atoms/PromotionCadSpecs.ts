export type CadPovKey = "top" | "bottom" | "right" | "left";
export type CadLayoutMode = "quad" | CadPovKey;

export type CadComponentKey =
  | "top_cover"
  | "base_plate"
  | "front_panel"
  | "rear_panel"
  | "left_panel"
  | "right_panel"
  | "mikrotik"
  | "ruijie"
  | "usb_mifi"
  | "jumper_cable"
  | "fasteners";

export interface CadComponentSpec {
  readonly key: CadComponentKey;
  readonly shortLabel: string;
  readonly category: string;
  readonly title: string;
  readonly dims: string;
  readonly desc: string;
  readonly specs: Readonly<Record<string, string>>;
}

export interface CadPovMeta {
  readonly id: CadPovKey;
  readonly badgeTitle: string;
  readonly navLabel: string;
  readonly subtitle: string;
  readonly dotColorClass: string;
}

export const PORTABLE_CAD_DIMENSIONS = {
  widthMm: 240,
  depthMm: 175,
  heightMm: 42,
  wallMm: 3,
  // Skala scene Three.js: 1 unit = 10 mm
  widthUnits: 24.0,
  depthUnits: 17.5,
  heightUnits: 4.2,
  wallUnits: 0.3,
  innerHeightUnits: 3.6,
} as const;

export const PORTABLE_CAD_POVS: readonly CadPovMeta[] = [
  {
    id: "top",
    badgeTitle: "POV 1: ATAS (TOP VIEW)",
    navLabel: "Atas",
    subtitle: "Top Exhaust • Layout Internal 240×175mm",
    dotColorClass: "bg-sky-400 animate-pulse",
  },
  {
    id: "bottom",
    badgeTitle: "POV 2: BAWAH (BOTTOM VIEW)",
    navLabel: "Bawah",
    subtitle: "Base Plate 3mm • Brass Standoff M3 & Rubber Feet",
    dotColorClass: "bg-amber-400",
  },
  {
    id: "right",
    badgeTitle: "POV 3: KANAN (RIGHT VIEW)",
    navLabel: "Kanan",
    subtitle: "Kisi Ventilasi Cross-Flow • Sisi Switch Ruijie",
    dotColorClass: "bg-emerald-400",
  },
  {
    id: "left",
    badgeTitle: "POV 4: KIRI (LEFT VIEW)",
    navLabel: "Kiri",
    subtitle: "Slot Akses 35×15mm • Port USB 3.0 Modem MiFi",
    dotColorClass: "bg-purple-400",
  },
] as const;

export const PORTABLE_CAD_SPECS: Readonly<Record<CadComponentKey, CadComponentSpec>> = {
  top_cover: {
    key: "top_cover",
    shortLabel: "Top Cover",
    category: "AKRILIK LASER CUT 3MM",
    title: "Tutup Atas Berventilasi (Top Cover)",
    dims: "Dimensi: 240 × 175 × 3.0 mm",
    desc: "Pelat akrilik bening 3mm dengan kisi pembuangan panas (top exhaust) tepat di atas bodi logam MikroTik hEX S dan Switch Ruijie. Dikunci dengan 4 baut thumb screw M3.",
    specs: {
      Material: "Akrilik Bening 3mm",
      Ventilasi: "18 Slot Cross-Exhaust",
      Pengunci: "4× Baut M3 Corner",
      Grafir: "CBT PORTABLE CORE",
    },
  },
  base_plate: {
    key: "base_plate",
    shortLabel: "Base Plate",
    category: "AKRILIK LASER CUT 3MM",
    title: "Pelat Dasar & Dudukan (Base Plate)",
    dims: "Dimensi: 240 × 175 × 3.0 mm",
    desc: "Pelat dasar akrilik dengan lubang presisi untuk 8× brass standoff M3, kisi ventilasi bawah, dan 4 kaki karet anti-selip.",
    specs: {
      Material: "Akrilik Bening 3mm",
      Standoff: "8× Brass M3 (5mm)",
      Kaki: "4× Rubber Feet 3M",
      Ventilasi: "11 Slot Bawah",
    },
  },
  front_panel: {
    key: "front_panel",
    shortLabel: "Front I/O",
    category: "PANEL I/O DEPAN",
    title: "Front I/O Panel (Akses Port)",
    dims: "Dimensi: 234 × 36 × 3.0 mm",
    desc: "Panel depan berlubang presisi untuk akses langsung kabel LAN Server CBT (Ether 1), Proktor (Ether 3), 4 port PoE+ Access Point, dan dua jack daya DC.",
    specs: {
      "Port LAN": "E1, E3 + 4× PoE+",
      "Port Daya": "DC 24V & DC 54V",
      Ketebalan: "3.0 mm Laser Cut",
      Label: "Grafir Laser Biru",
    },
  },
  rear_panel: {
    key: "rear_panel",
    shortLabel: "Rear Vent",
    category: "PANEL SIRKULASI BELAKANG",
    title: "Rear Ventilation Panel",
    dims: "Dimensi: 234 × 36 × 3.0 mm",
    desc: "Dinding akrilik belakang dengan 16 celah kisi vertikal untuk membuang udara hangat dari bagian belakang router dan switch.",
    specs: {
      "Jumlah Slot": "16 Celah Vertikal",
      "Ukuran Slot": "3 × 24 mm",
      Sirkulasi: "Passive Cross-Flow",
      Ketebalan: "3.0 mm",
    },
  },
  left_panel: {
    key: "left_panel",
    shortLabel: "Left Panel",
    category: "PANEL SAMPING KIRI",
    title: "Left Panel + Slot Akses USB MiFi",
    dims: "Dimensi: 175 × 36 × 3.0 mm",
    desc: "Dilengkapi bukaan persegi 35 × 15 mm yang sejajar dengan port USB 3.0 MikroTik hEX S untuk memantau LED atau mencabut Modem USB MiFi tanpa membuka boks.",
    specs: {
      "Slot USB": "35 × 15 mm Cutout",
      Ventilasi: "8 Slot Samping",
      Fungsi: "Akses Modem USB",
      Ketebalan: "3.0 mm",
    },
  },
  right_panel: {
    key: "right_panel",
    shortLabel: "Right Panel",
    category: "PANEL SAMPING KANAN",
    title: "Right Panel (Ventilasi Switch)",
    dims: "Dimensi: 175 × 36 × 3.0 mm",
    desc: "Dinding samping kanan dengan 13 celah kisi udara pasif sejajar sirip pendingin Switch PoE Ruijie RG-ES206GC-P.",
    specs: {
      "Jumlah Slot": "13 Celah Vertikal",
      "Ukuran Slot": "3 × 24 mm",
      Sirkulasi: "Intake Udara Dingin",
      Ketebalan: "3.0 mm",
    },
  },
  mikrotik: {
    key: "mikrotik",
    shortLabel: "MikroTik hEX S",
    category: "CORE ROUTER (500+ USER)",
    title: "MikroTik hEX S (E60iUGS)",
    dims: "Dimensi: 113 × 89 × 28 mm",
    desc: "Router inti seukuran telapak tangan dengan CPU Dual-Core ARM 950 MHz, RAM 512 MB, 5 port Gigabit RJ45, 1 port SFP, dan port USB 3.0 Type-A untuk tethering Modem MiFi.",
    specs: {
      "CPU & RAM": "Dual-Core 950MHz / 512MB",
      "Subnet CBT": "10.10.0.1/22 (1022 IP)",
      "Port USB": "USB 3.0 Type-A (lte1)",
      Daya: "DC 24V / 1.2A",
    },
  },
  ruijie: {
    key: "ruijie",
    shortLabel: "Switch Ruijie",
    category: "GIGABIT POE+ SWITCH",
    title: "Ruijie Reyee RG-ES206GC-P",
    dims: "Dimensi: 148 × 78 × 26 mm",
    desc: "Switch Gigabit fanless 6-port dengan 4 port PoE+ (total budget 54W) untuk menyalakan 4–5 unit Access Point Wi-Fi 6 di ruang ujian hanya lewat satu kabel LAN.",
    specs: {
      "Port PoE+": "4× Gigabit 802.3af/at",
      Uplink: "2× Gigabit Non-PoE",
      "Budget Daya": "54 Watt Total",
      Pendinginan: "Fanless Pasif",
    },
  },
  usb_mifi: {
    key: "usb_mifi",
    shortLabel: "Modem USB MiFi",
    category: "SUMBER INTERNET PORTABEL",
    title: "Modem USB MiFi / LTE Dongle",
    dims: "Dimensi: ~88 × 28 × 12 mm",
    desc: "Terhubung langsung ke port USB 3.0 MikroTik hEX S sebagai interface lte1. Akses internet diblokir bagi 500 peserta ujian dan hanya dibuka untuk Server CBT & Proktor.",
    specs: {
      Interface: "USB RNDIS / lte1",
      "Akses Klien": "Diblokir Firewall",
      "Akses Proktor": "NAT Masquerade",
      Posisi: "Slot Samping Kiri",
    },
  },
  jumper_cable: {
    key: "jumper_cable",
    shortLabel: "Kabel Jumper",
    category: "KABEL INTERNAL",
    title: "Kabel Jumper Flat UTP Cat6 (15 cm)",
    dims: "Panjang: 150 mm (Flat Profile)",
    desc: "Kabel patch cord UTP pipih yang menghubungkan Ether 2 MikroTik hEX S menuju Port Uplink Switch Ruijie di dalam ruang sempit 15 mm tanpa menekuk konektor RJ45.",
    specs: {
      Kategori: "Cat6 Gigabit Flat",
      Panjang: "15 cm",
      "Dari Port": "hEX S Ether 2",
      "Ke Port": "Ruijie Uplink 1",
    },
  },
  fasteners: {
    key: "fasteners",
    shortLabel: "Standoff & Baut",
    category: "HARDWARE & MOUNTING",
    title: "Baut Thumb Screw & Brass Standoff M3",
    dims: "Ulir Metrik M3 • Standoff 5 mm",
    desc: "4 baut thumb screw M3 mengunci tutup atas ke blok sudut akrilik agar mudah dibuka tanpa obeng, serta 8 brass standoff M3 mengganjal dasar router dan switch.",
    specs: {
      "Thumb Screw": "4× M3 Top Cover",
      Standoff: "8× Brass M3 (5mm)",
      "Corner Block": "4× Akrilik 12×12mm",
      "Kaki Karet": "4× Ø12mm × 3mm",
    },
  },
};

export const PORTABLE_CAD_QUICK_INSPECT_KEYS: readonly CadComponentKey[] = [
  "mikrotik",
  "ruijie",
  "usb_mifi",
  "front_panel",
  "top_cover",
  "jumper_cable",
] as const;
