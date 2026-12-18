export type ThemeId =
  | 'navy-gold'
  | 'emerald-gold'
  | 'royal-cyan'
  | 'maroon-gold'
  | 'batik-nusantara'
  | 'obsidian-platinum'
  | 'teal-amber'
  | 'indigo-rose'
  | 'crimson-silver'
  | 'forest-bronze'
  | 'sapphire-gold'
  | 'slate-copper';

export type PaperSize = 'A4' | 'F4';

export type PrintScope = 'active' | 'all' | 'range';

export type PrintMargin = 'full' | 'safe';

export type NameFontStyle = 'serif' | 'script' | 'sans';

export type ControlTab = 'instansi' | 'siswa' | 'desain' | 'cetak';

export interface InstitutionConfig {
  kopBaris1: string;
  kopBaris2: string;
  namaSekolah: string;
  kopBaris4: string;
  kopBaris5: string;
  judulPiagam: string;
  nomorSurat: string;
  namaKepsek: string;
  pangkatGolongan: string;
  nip: string;
  tempatTanggal: string;
  keteranganKegiatan: string;
}

export interface StudentRecord {
  id: string;
  namaSiswa: string;
  nisn: string;
  kelas: string;
  konsentrasiKeahlian: string;
  peringkat: string;
}

export interface VisualAssetsConfig {
  theme: ThemeId;
  nameFont: NameFontStyle;
  showWatermark: boolean;
  showCenterLogoWatermark: boolean;
  centerLogoOpacity: number;
  showSeal: boolean;
  showLeftLogo: boolean;
  leftLogoDataUrl: string | null;
  leftLogoScale: number;
  showRightLogo: boolean;
  rightLogoDataUrl: string;
  rightLogoScale: number;
  signatureDataUrl: string | null;
  signatureScale: number;
}

export interface PrintConfig {
  paperSize: PaperSize;
  scope: PrintScope;
  rangeStart: number;
  rangeEnd: number;
  marginMode: PrintMargin;
}

export interface PaperSpec {
  id: PaperSize;
  label: string;
  shortLabel: string;
  widthMm: number;
  heightMm: number;
  widthPx: number;
  heightPx: number;
}

export interface ThemeSpec {
  id: ThemeId;
  name: string;
  subtitle: string;
  primaryColor: string;
  accentColor: string;
  paperBg: string;
  textColor: string;
}
