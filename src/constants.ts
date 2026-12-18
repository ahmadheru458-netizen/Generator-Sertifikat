import {
  InstitutionConfig,
  PaperSize,
  PaperSpec,
  PrintConfig,
  StudentRecord,
  ThemeSpec,
  VisualAssetsConfig,
} from './types';

export const DEFAULT_DOCUMENT_TITLE =
  'Generator Piagam Penghargaan Otomatis - SMK Negeri 1 Sidayu';

function sanitizeFilenamePart(value: string): string {
  return value
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildPrintFilename(
  students: StudentRecord[],
  activeStudentIndex: number,
  printConfig: PrintConfig
): string {
  if (students.length === 0) return DEFAULT_DOCUMENT_TITLE;

  let targets: StudentRecord[] = [];
  if (printConfig.scope === 'active') {
    const active = students[activeStudentIndex];
    if (active) targets = [active];
  } else if (printConfig.scope === 'all') {
    targets = students;
  } else {
    const start = Math.max(1, Math.min(students.length, printConfig.rangeStart || 1));
    const end = Math.max(start, Math.min(students.length, printConfig.rangeEnd || students.length));
    targets = students.slice(start - 1, end);
  }

  if (targets.length === 0) return DEFAULT_DOCUMENT_TITLE;

  const first = targets[0];
  const nama = sanitizeFilenamePart(first.namaSiswa) || 'Siswa';
  const kelas = sanitizeFilenamePart(first.kelas);
  const base = kelas && kelas !== '-' ? `${nama}_${kelas}` : nama;

  return targets.length === 1 ? base : `${base}_dan_${targets.length - 1}_lainnya`;
}

export const DEFAULT_RIGHT_LOGO_PATH = '/assets/aistudio/logo_d004d6e9.png';

export const DEFAULT_INSTITUTION: InstitutionConfig = {
  kopBaris1: 'PEMERINTAH PROVINSI JAWA TIMUR',
  kopBaris2: 'DINAS PENDIDIKAN',
  namaSekolah: 'SMK NEGERI 1 SIDAYU',
  kopBaris4: 'Jalan Raya Wadeng Kec. Sidayu Kab. Gresik Jawa Timur 61153',
  kopBaris5:
    'Telp. 08113199901, Laman: www.smkn1sidayu.sch.id, Pos-el : smkn1sidayugresik@gmail.com',
  judulPiagam: 'PIAGAM PENGHARGAAN',
  nomorSurat: '421.5/ ... /101.6.24/2026',
  namaKepsek: 'Arni Sulistyowati, S.Pd., M.Pd.',
  pangkatGolongan: 'Pembina Utama Muda, IV/c',
  nip: '19720831 199702 2 004',
  tempatTanggal: 'Gresik, 18 Desember 2026',
  keteranganKegiatan:
    'Atas capaian prestasi akademik terbaik yang diraih pada Penilaian Akhir Semester Ganjil Tahun Ajaran 2026/2027.',
};

export const SAMPLE_STUDENTS: StudentRecord[] = [
  {
    id: 'sample-1',
    namaSiswa: 'Ahmad Fathurrohman Al-Farizi',
    nisn: '0084129301',
    kelas: 'XI TKJ 1',
    konsentrasiKeahlian: 'Teknik Komputer dan Jaringan',
    peringkat: 'PERINGKAT 1',
  },
  {
    id: 'sample-2',
    namaSiswa: 'Siti Nur Aisyah Rahmawati',
    nisn: '0075382914',
    kelas: 'XII TKR 2',
    konsentrasiKeahlian: 'Teknik Kendaraan Ringan',
    peringkat: 'PERINGKAT 1',
  },
  {
    id: 'sample-3',
    namaSiswa: 'Muhammad Rizky Pratama Putra',
    nisn: '0091847263',
    kelas: 'X DKV 1',
    konsentrasiKeahlian: 'Desain Komunikasi Visual',
    peringkat: 'PERINGKAT 2',
  },
  {
    id: 'sample-4',
    namaSiswa: 'Nadia Putri Kusuma Wardani',
    nisn: '0086471925',
    kelas: 'XI AKL 1',
    konsentrasiKeahlian: 'Akuntansi dan Keuangan Lembaga',
    peringkat: 'PERINGKAT 3',
  },
];

export const DEFAULT_VISUAL_ASSETS: VisualAssetsConfig = {
  theme: 'navy-gold',
  nameFont: 'serif',
  showWatermark: true,
  showCenterLogoWatermark: true,
  centerLogoOpacity: 10,
  showSeal: true,
  showLeftLogo: true,
  leftLogoDataUrl: null,
  leftLogoScale: 112,
  showRightLogo: true,
  rightLogoDataUrl: DEFAULT_RIGHT_LOGO_PATH,
  rightLogoScale: 100,
  signatureDataUrl: null,
  signatureScale: 100,
};

export const DEFAULT_PRINT_CONFIG: PrintConfig = {
  paperSize: 'A4',
  scope: 'active',
  rangeStart: 1,
  rangeEnd: 4,
  marginMode: 'full',
};

// 96 DPI pixel equivalents: mm * 96 / 25.4
export const PAPER_SPECS: Record<PaperSize, PaperSpec> = {
  A4: {
    id: 'A4',
    label: 'A4 Landscape (297 × 210 mm)',
    shortLabel: 'A4 · 297×210 mm',
    widthMm: 297,
    heightMm: 210,
    widthPx: 1122.52,
    heightPx: 793.7,
  },
  F4: {
    id: 'F4',
    label: 'F4 / Folio Landscape (330 × 215 mm)',
    shortLabel: 'F4 · 330×215 mm',
    widthMm: 330,
    heightMm: 215,
    widthPx: 1247.24,
    heightPx: 812.6,
  },
};

export const CERTIFICATE_THEMES: ThemeSpec[] = [
  {
    id: 'navy-gold',
    name: 'Modern Navy & Gold',
    subtitle: 'Formal Elegan',
    primaryColor: '#0F2347',
    accentColor: '#C6973F',
    paperBg: '#FFFDF8',
    textColor: '#132238',
  },
  {
    id: 'emerald-gold',
    name: 'Klasik Emerald & Gold',
    subtitle: 'Prestisius',
    primaryColor: '#0C3B2E',
    accentColor: '#C8A03F',
    paperBg: '#FCFBF7',
    textColor: '#102D24',
  },
  {
    id: 'royal-cyan',
    name: 'Royal Blue & Cyan',
    subtitle: 'Futuristik Kejuruan',
    primaryColor: '#153B8B',
    accentColor: '#0284C7',
    paperBg: '#FFFFFF',
    textColor: '#0F172A',
  },
  {
    id: 'maroon-gold',
    name: 'Marun & Emas Agung',
    subtitle: 'Kehormatan Klasik',
    primaryColor: '#6B1422',
    accentColor: '#D4A843',
    paperBg: '#FFFDF7',
    textColor: '#2B1015',
  },
  {
    id: 'batik-nusantara',
    name: 'Batik Sogan Nusantara',
    subtitle: 'Ornamen Tradisional',
    primaryColor: '#4A2C18',
    accentColor: '#C8963E',
    paperBg: '#FDF9F0',
    textColor: '#2D1A0E',
  },
  {
    id: 'obsidian-platinum',
    name: 'Obsidian & Platinum',
    subtitle: 'Minimalis Eksekutif',
    primaryColor: '#111827',
    accentColor: '#64748B',
    paperBg: '#FFFFFF',
    textColor: '#111827',
  },
  {
    id: 'teal-amber',
    name: 'Toska & Amber Vokasi',
    subtitle: 'Modern Dinamis',
    primaryColor: '#0F4C5C',
    accentColor: '#D97706',
    paperBg: '#F9FCFC',
    textColor: '#0D333E',
  },
  {
    id: 'indigo-rose',
    name: 'Indigo & Rose Gold',
    subtitle: 'Artistik Kreatif',
    primaryColor: '#2E1A47',
    accentColor: '#C97B63',
    paperBg: '#FFFCFA',
    textColor: '#231438',
  },
  {
    id: 'crimson-silver',
    name: 'Merah Garuda & Perak',
    subtitle: 'Nasionalisme Formal',
    primaryColor: '#8B1520',
    accentColor: '#94A3B8',
    paperBg: '#FFFDFD',
    textColor: '#2B1114',
  },
  {
    id: 'forest-bronze',
    name: 'Hijau Rimba & Perunggu',
    subtitle: 'Klasik Akademik',
    primaryColor: '#1B4332',
    accentColor: '#B07D3B',
    paperBg: '#FBFBF6',
    textColor: '#132A20',
  },
  {
    id: 'sapphire-gold',
    name: 'Safir & Emas Guilloche',
    subtitle: 'Diploma Resmi',
    primaryColor: '#102A5C',
    accentColor: '#D4A843',
    paperBg: '#FCFDFF',
    textColor: '#0F2242',
  },
  {
    id: 'slate-copper',
    name: 'Arang & Tembaga Modern',
    subtitle: 'Industri & Teknologi',
    primaryColor: '#1E293B',
    accentColor: '#C26D3D',
    paperBg: '#FCFCFD',
    textColor: '#0F172A',
  },
];
