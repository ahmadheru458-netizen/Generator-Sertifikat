import {
  InstitutionConfig,
  PaperSize,
  PaperSpec,
  PrintConfig,
  StudentRecord,
  ThemeSpec,
  VisualAssetsConfig,
} from './types';

export const DEFAULT_RIGHT_LOGO_PATH = '/assets/aistudio/logo_d004d6e9.png';

export const DEFAULT_INSTITUTION: InstitutionConfig = {
  kopBaris1: 'PEMERINTAH PROVINSI JAWA TIMUR',
  kopBaris2: 'DINAS PENDIDIKAN',
  namaSekolah: 'SMK NEGERI 1 SIDAYU',
  judulPiagam: 'PIAGAM PENGHARGAAN',
  nomorSurat: '421.5/ ... /101.6.24/2026',
  namaKepsek: 'Arni Sulistyowati, S.Pd., M.Pd.',
  pangkatGolongan: 'Pembina Utama Muda, IV/c',
  nip: '19720831 199702 2 004',
  tempatTanggal: 'Gresik, 18 Desember 2026',
  keteranganKegiatan:
    'Atas prestasinya dalam Penilaian Akhir Semester / Tahun Ajaran 2026/2027',
};

export const SAMPLE_STUDENTS: StudentRecord[] = [
  {
    id: 'sample-1',
    namaSiswa: 'Ahmad Fathurrohman Al-Farizi',
    kelas: 'XI TKJ 1',
    konsentrasiKeahlian: 'Teknik Komputer dan Jaringan',
    peringkat: 'PERINGKAT 1',
  },
  {
    id: 'sample-2',
    namaSiswa: 'Siti Nur Aisyah Rahmawati',
    kelas: 'XII TKR 2',
    konsentrasiKeahlian: 'Teknik Kendaraan Ringan',
    peringkat: 'PERINGKAT 1',
  },
  {
    id: 'sample-3',
    namaSiswa: 'Muhammad Rizky Pratama Putra',
    kelas: 'X DKV 1',
    konsentrasiKeahlian: 'Desain Komunikasi Visual',
    peringkat: 'PERINGKAT 2',
  },
  {
    id: 'sample-4',
    namaSiswa: 'Nadia Putri Kusuma Wardani',
    kelas: 'XI AKL 1',
    konsentrasiKeahlian: 'Akuntansi dan Keuangan Lembaga',
    peringkat: 'PERINGKAT 3',
  },
];

export const DEFAULT_VISUAL_ASSETS: VisualAssetsConfig = {
  theme: 'navy-gold',
  nameFont: 'serif',
  showLeftLogo: true,
  leftLogoDataUrl: null,
  showRightLogo: true,
  rightLogoDataUrl: DEFAULT_RIGHT_LOGO_PATH,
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
];
