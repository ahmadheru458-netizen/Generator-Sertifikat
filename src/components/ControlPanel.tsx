import React, { useRef, useState } from 'react';
import {
  Building2,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  FileUp,
  Palette,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  buildPrintFilename,
  CERTIFICATE_THEMES,
  DEFAULT_RIGHT_LOGO_PATH,
  PAPER_SPECS,
} from '../constants';
import {
  ControlTab,
  InstitutionConfig,
  PaperSize,
  PrintConfig,
  StudentRecord,
  VisualAssetsConfig,
} from '../types';
import { createStudentId, downloadCsvTemplate, parseStudentText } from '../utils/csvParser';
import { downloadExcelTemplate, parseXlsxFile } from '../utils/xlsxHelper';

interface ControlPanelProps {
  activeTab: ControlTab;
  onTabChange: (tab: ControlTab) => void;
  institution: InstitutionConfig;
  onUpdateInstitution: (next: InstitutionConfig) => void;
  onResetInstitution: () => void;
  students: StudentRecord[];
  activeStudentIndex: number;
  onSelectStudent: (index: number) => void;
  onSetStudents: (next: StudentRecord[]) => void;
  onLoadSampleStudents: () => void;
  visuals: VisualAssetsConfig;
  onUpdateVisuals: (next: VisualAssetsConfig) => void;
  printConfig: PrintConfig;
  onUpdatePrintConfig: (next: PrintConfig) => void;
  onPrint: () => void;
  onDownloadStandaloneHtml: () => void;
  isExportingHtml: boolean;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  activeTab,
  onTabChange,
  institution,
  onUpdateInstitution,
  onResetInstitution,
  students,
  activeStudentIndex,
  onSelectStudent,
  onSetStudents,
  onLoadSampleStudents,
  visuals,
  onUpdateVisuals,
  printConfig,
  onUpdatePrintConfig,
  onPrint,
  onDownloadStandaloneHtml,
  isExportingHtml,
}) => {
  const csvInputRef = useRef<HTMLInputElement>(null);
  const leftLogoRef = useRef<HTMLInputElement>(null);
  const rightLogoRef = useRef<HTMLInputElement>(null);
  const signatureRef = useRef<HTMLInputElement>(null);

  const [bulkMode, setBulkMode] = useState<'grid' | 'paste'>('grid');
  const [gridRows, setGridRows] = useState<
    {
      namaSiswa: string;
      nisn: string;
      kelas: string;
      konsentrasiKeahlian: string;
      peringkat: string;
    }[]
  >([
    { namaSiswa: '', nisn: '', kelas: '', konsentrasiKeahlian: '', peringkat: 'PERINGKAT 1' },
    { namaSiswa: '', nisn: '', kelas: '', konsentrasiKeahlian: '', peringkat: 'PERINGKAT 2' },
    { namaSiswa: '', nisn: '', kelas: '', konsentrasiKeahlian: '', peringkat: 'PERINGKAT 3' },
  ]);
  const [pasteText, setPasteText] = useState('');
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [copiedHeader, setCopiedHeader] = useState(false);
  const [newStudent, setNewStudent] = useState({
    namaSiswa: '',
    nisn: '',
    kelas: '',
    konsentrasiKeahlian: '',
    peringkat: 'PERINGKAT 1',
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<StudentRecord | null>(null);

  const handleField = (key: keyof InstitutionConfig, value: string) => {
    onUpdateInstitution({ ...institution, [key]: value });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isXlsx = /\.xlsx$/i.test(file.name);

    if (isXlsx) {
      try {
        const records = await parseXlsxFile(file);
        if (records.length > 0) {
          onSetStudents(records);
          onSelectStudent(0);
          setImportFeedback(
            `Berhasil mengimpor ${records.length} data siswa dari file Excel (.xlsx).`
          );
        } else {
          setImportFeedback('File Excel kosong atau format kolom tidak terbaca.');
        }
      } catch (err) {
        const msg =
          err instanceof Error && err.message
            ? err.message
            : 'Gagal membaca file .xlsx. Pastikan file tidak dikunci password.';
        setImportFeedback(msg);
      }
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result ?? '');
      const { records, delimiterUsed } = parseStudentText(content, false);
      if (records.length > 0) {
        onSetStudents(records);
        onSelectStudent(0);
        setImportFeedback(
          `Berhasil mengimpor ${records.length} data siswa (pemisah "${delimiterUsed === ';' ? 'titik koma' : delimiterUsed === '\t' ? 'tab' : 'koma'}").`
        );
      } else {
        setImportFeedback('File CSV kosong atau format kolom tidak terbaca.');
      }
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  const handleCopyColumnHeaders = async () => {
    const tsv = 'NAMA_SISWA\tNISN\tKELAS\tKONSENTRASI_KEAHLIAN\tPERINGKAT';
    try {
      await navigator.clipboard.writeText(tsv);
      setCopiedHeader(true);
      setTimeout(() => setCopiedHeader(false), 1800);
    } catch {
      setImportFeedback(
        'Salin header manual: NAMA_SISWA | NISN | KELAS | KONSENTRASI_KEAHLIAN | PERINGKAT'
      );
    }
  };

  const handleGridCellChange = (
    rowIndex: number,
    field: 'namaSiswa' | 'nisn' | 'kelas' | 'konsentrasiKeahlian' | 'peringkat',
    value: string
  ) => {
    setGridRows((prev) =>
      prev.map((row, idx) => (idx === rowIndex ? { ...row, [field]: value } : row))
    );
  };

  const handleGridCellPaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
    startRow: number,
    startCol: number
  ) => {
    const text = e.clipboardData.getData('text');
    if (!text || (!text.includes('\t') && !text.includes('\n'))) return;
    e.preventDefault();

    const lines = text
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n')
      .filter((l) => l.trim().length > 0);
    if (lines.length === 0) return;

    const fields: (
      | 'namaSiswa'
      | 'nisn'
      | 'kelas'
      | 'konsentrasiKeahlian'
      | 'peringkat'
    )[] = ['namaSiswa', 'nisn', 'kelas', 'konsentrasiKeahlian', 'peringkat'];

    setGridRows((prev) => {
      const next = [...prev];
      while (next.length < startRow + lines.length) {
        next.push({
          namaSiswa: '',
          nisn: '',
          kelas: '',
          konsentrasiKeahlian: '',
          peringkat: '',
        });
      }
      lines.forEach((line, rOff) => {
        const cols = line.split('\t');
        const targetRow = { ...next[startRow + rOff] };
        cols.forEach((val, cOff) => {
          const targetCol = startCol + cOff;
          if (targetCol < fields.length) {
            targetRow[fields[targetCol]] = val.trim();
          }
        });
        next[startRow + rOff] = targetRow;
      });
      return next;
    });
  };

  const handleGridImport = (mode: 'replace' | 'append') => {
    const valid = gridRows
      .filter((r) => r.namaSiswa.trim().length > 0)
      .map((r) => ({
        id: createStudentId(),
        namaSiswa: r.namaSiswa.trim(),
        nisn: r.nisn.trim(),
        kelas: r.kelas.trim() || '-',
        konsentrasiKeahlian: r.konsentrasiKeahlian.trim() || '-',
        peringkat: r.peringkat.trim() || 'PERINGKAT 1',
      }));

    if (valid.length === 0) {
      setImportFeedback('Isi minimal 1 kolom NAMA_SISWA terlebih dahulu.');
      return;
    }

    if (mode === 'replace') {
      onSetStudents(valid);
      onSelectStudent(0);
      setImportFeedback(`Memuat ${valid.length} siswa dari pengisian per kolom.`);
    } else {
      const combined = [...students, ...valid];
      onSetStudents(combined);
      onSelectStudent(students.length);
      setImportFeedback(`Menambahkan ${valid.length} siswa dari pengisian per kolom.`);
    }
    setGridRows([
      { namaSiswa: '', nisn: '', kelas: '', konsentrasiKeahlian: '', peringkat: 'PERINGKAT 1' },
      { namaSiswa: '', nisn: '', kelas: '', konsentrasiKeahlian: '', peringkat: 'PERINGKAT 2' },
      { namaSiswa: '', nisn: '', kelas: '', konsentrasiKeahlian: '', peringkat: 'PERINGKAT 3' },
    ]);
  };

  const handlePasteImport = (mode: 'replace' | 'append') => {
    if (!pasteText.trim()) return;
    const { records } = parseStudentText(pasteText, true);
    if (records.length === 0) {
      setImportFeedback('Tidak ada baris data yang valid ditemukan.');
      return;
    }
    if (mode === 'replace') {
      onSetStudents(records);
      onSelectStudent(0);
      setImportFeedback(`Memuat ${records.length} data siswa dari teks tempel.`);
    } else {
      const combined = [...students, ...records];
      onSetStudents(combined);
      onSelectStudent(students.length);
      setImportFeedback(`Menambahkan ${records.length} siswa baru ke daftar.`);
    }
    setPasteText('');
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.namaSiswa.trim()) return;
    const record: StudentRecord = {
      id: createStudentId(),
      namaSiswa: newStudent.namaSiswa.trim(),
      nisn: newStudent.nisn.trim(),
      kelas: newStudent.kelas.trim() || '-',
      konsentrasiKeahlian: newStudent.konsentrasiKeahlian.trim() || '-',
      peringkat: newStudent.peringkat.trim() || 'PERINGKAT 1',
    };
    const next = [...students, record];
    onSetStudents(next);
    onSelectStudent(next.length - 1);
    setNewStudent({
      namaSiswa: '',
      nisn: '',
      kelas: '',
      konsentrasiKeahlian: '',
      peringkat: 'PERINGKAT 1',
    });
  };

  const handleDeleteStudent = (id: string, idx: number) => {
    const next = students.filter((s) => s.id !== id);
    onSetStudents(next);
    if (next.length === 0) {
      onSelectStudent(0);
    } else if (activeStudentIndex >= next.length) {
      onSelectStudent(next.length - 1);
    } else if (idx < activeStudentIndex) {
      onSelectStudent(activeStudentIndex - 1);
    }
  };

  const handleSaveEdit = () => {
    if (!editDraft) return;
    onSetStudents(students.map((s) => (s.id === editDraft.id ? editDraft : s)));
    setEditingId(null);
    setEditDraft(null);
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'leftLogoDataUrl' | 'rightLogoDataUrl' | 'signatureDataUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = String(ev.target?.result ?? '');
      if (!dataUrl) return;
      if (target === 'leftLogoDataUrl') {
        onUpdateVisuals({ ...visuals, leftLogoDataUrl: dataUrl, showLeftLogo: true });
      } else if (target === 'rightLogoDataUrl') {
        onUpdateVisuals({ ...visuals, rightLogoDataUrl: dataUrl, showRightLogo: true });
      } else {
        onUpdateVisuals({ ...visuals, signatureDataUrl: dataUrl });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const tabs: { id: ControlTab; label: string; icon: React.ReactNode }[] = [
    { id: 'instansi', label: 'Instansi', icon: <Building2 className="w-3.5 h-3.5" /> },
    { id: 'siswa', label: 'Data Siswa', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'desain', label: 'Desain', icon: <Palette className="w-3.5 h-3.5" /> },
    { id: 'cetak', label: 'Cetak A4/F4', icon: <Printer className="w-3.5 h-3.5" /> },
  ];

  const printFilename = buildPrintFilename(students, activeStudentIndex, printConfig);

  const printableCount = (() => {
    if (students.length === 0) return 0;
    if (printConfig.scope === 'active') return 1;
    if (printConfig.scope === 'all') return students.length;
    const s = Math.max(1, Math.min(students.length, printConfig.rangeStart || 1));
    const e = Math.max(s, Math.min(students.length, printConfig.rangeEnd || students.length));
    return e - s + 1;
  })();

  return (
    <aside className="no-print w-full lg:w-[430px] xl:w-[460px] shrink-0 bg-white border-r border-slate-200 flex flex-col lg:h-[calc(100vh-57px)]">
      {/* Tab Navigation */}
      <div className="p-2.5 border-b border-slate-200 bg-slate-50/80">
        <div className="grid grid-cols-4 gap-1 p-1 bg-slate-200/70 rounded-lg">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center justify-center gap-1.5 px-2 py-2 rounded-md text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto thin-scrollbar p-4 space-y-5">
        {/* TAB 1: INSTANSI */}
        {activeTab === 'instansi' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Identitas & Kop Instansi</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perubahan langsung tampil di pratinjau piagam.
                </p>
              </div>
              <button
                type="button"
                onClick={onResetInstitution}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Default
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Baris Kop 1
                </label>
                <input
                  type="text"
                  value={institution.kopBaris1}
                  onChange={(e) => handleField('kopBaris1', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Baris Kop 2
                </label>
                <input
                  type="text"
                  value={institution.kopBaris2}
                  onChange={(e) => handleField('kopBaris2', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Sekolah (Baris Kop 3)
                </label>
                <input
                  type="text"
                  value={institution.namaSekolah}
                  onChange={(e) => handleField('namaSekolah', e.target.value)}
                  className="w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Baris Kop 4 (Alamat Sekolah)
                </label>
                <input
                  type="text"
                  value={institution.kopBaris4}
                  onChange={(e) => handleField('kopBaris4', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Baris Kop 5 (Telp, Laman & Pos-el)
                </label>
                <input
                  type="text"
                  value={institution.kopBaris5}
                  onChange={(e) => handleField('kopBaris5', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Judul Piagam
                  </label>
                  <input
                    type="text"
                    value={institution.judulPiagam}
                    onChange={(e) => handleField('judulPiagam', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nomor Surat
                  </label>
                  <input
                    type="text"
                    value={institution.nomorSurat}
                    onChange={(e) => handleField('nomorSurat', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Tips: ketik {'{NO}'} untuk nomor urut otomatis (001, 002).
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Keterangan Kegiatan
                </label>
                <textarea
                  rows={2}
                  value={institution.keteranganKegiatan}
                  onChange={(e) => handleField('keteranganKegiatan', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900 resize-none"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tempat & Tanggal
                  </label>
                  <input
                    type="text"
                    value={institution.tempatTanggal}
                    onChange={(e) => handleField('tempatTanggal', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Kepala Sekolah
                  </label>
                  <input
                    type="text"
                    value={institution.namaKepsek}
                    onChange={(e) => handleField('namaKepsek', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Pangkat / Golongan
                    </label>
                    <input
                      type="text"
                      value={institution.pangkatGolongan}
                      onChange={(e) => handleField('pangkatGolongan', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      NIP
                    </label>
                    <input
                      type="text"
                      value={institution.nip}
                      onChange={(e) => handleField('nip', e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DATA SISWA */}
        {activeTab === 'siswa' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Manajemen Data Siswa
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 font-mono-tabular">
                  Total: {students.length} siswa · Aktif #{students.length > 0 ? activeStudentIndex + 1 : 0}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={downloadExcelTemplate}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Download Template Excel 5 Kolom (.xlsx)"
                >
                  <Download className="w-3.5 h-3.5" />
                  Template Excel (.xlsx)
                </button>
                <button
                  type="button"
                  onClick={downloadCsvTemplate}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Download Template CSV (pemisah titik koma ;)"
                >
                  <Download className="w-3.5 h-3.5" />
                  CSV
                </button>
                <button
                  type="button"
                  onClick={onLoadSampleStudents}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Contoh Data
                </button>
              </div>
            </div>

            {/* Impor Massal (CSV / Excel / Sheets) + Pengisian Per Kolom */}
            <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/60 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-slate-600" />
                  Impor Massal (Excel / CSV / Sheets)
                </span>
                <input
                  ref={csvInputRef}
                  type="file"
                  accept=".xlsx,.csv,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => csvInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileUp className="w-3.5 h-3.5" />
                  Unggah .XLSX / .CSV
                </button>
              </div>

              {/* 5-Column Structure Guide + Copy Header */}
              <div className="bg-white border border-slate-200 rounded-lg p-2 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Format 5 Kolom Terpisah (A – E)
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyColumnHeaders}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors cursor-pointer"
                  >
                    {copiedHeader ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        Header Disalin
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Salin Header ke Excel/Sheets
                      </>
                    )}
                  </button>
                </div>
                <div className="grid grid-cols-5 gap-1 text-[10px] font-mono-tabular text-slate-700">
                  <div className="bg-slate-100 px-1.5 py-1 rounded truncate">
                    A: NAMA
                  </div>
                  <div className="bg-slate-100 px-1.5 py-1 rounded truncate">
                    B: NISN
                  </div>
                  <div className="bg-slate-100 px-1.5 py-1 rounded truncate">
                    C: KELAS
                  </div>
                  <div className="bg-slate-100 px-1.5 py-1 rounded truncate">
                    D: JURUSAN
                  </div>
                  <div className="bg-slate-100 px-1.5 py-1 rounded truncate">
                    E: JUARA
                  </div>
                </div>
              </div>

              {/* Mode Switcher: Isi Per Kolom vs Tempel Teks */}
              <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-200/70 rounded-lg">
                <button
                  type="button"
                  onClick={() => setBulkMode('grid')}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    bulkMode === 'grid'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Isi Per Kolom (A–E)
                </button>
                <button
                  type="button"
                  onClick={() => setBulkMode('paste')}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    bulkMode === 'paste'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tempel Teks Excel / CSV
                </button>
              </div>

              {bulkMode === 'grid' ? (
                <div className="space-y-2">
                  <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
                    <div className="grid grid-cols-[1.2fr_0.85fr_0.65fr_1.15fr_0.85fr] bg-slate-900 text-white text-[10px] font-semibold">
                      <div className="px-1.5 py-1.5 border-r border-slate-700 truncate">
                        NAMA_SISWA
                      </div>
                      <div className="px-1.5 py-1.5 border-r border-slate-700 truncate">
                        NISN
                      </div>
                      <div className="px-1.5 py-1.5 border-r border-slate-700 truncate">
                        KELAS
                      </div>
                      <div className="px-1.5 py-1.5 border-r border-slate-700 truncate">
                        KONSENTRASI
                      </div>
                      <div className="px-1.5 py-1.5 truncate">PERINGKAT</div>
                    </div>
                    <div className="divide-y divide-slate-200 max-h-[175px] overflow-y-auto thin-scrollbar">
                      {gridRows.map((row, rIdx) => (
                        <div
                          key={rIdx}
                          className="grid grid-cols-[1.2fr_0.85fr_0.65fr_1.15fr_0.85fr] divide-x divide-slate-200"
                        >
                          <input
                            type="text"
                            placeholder="Nama siswa..."
                            value={row.namaSiswa}
                            onChange={(e) =>
                              handleGridCellChange(rIdx, 'namaSiswa', e.target.value)
                            }
                            onPaste={(e) => handleGridCellPaste(e, rIdx, 0)}
                            className="px-1.5 py-1.5 text-[11px] bg-white focus:bg-blue-50/40 focus:outline-none min-w-0"
                          />
                          <input
                            type="text"
                            placeholder="0084129301"
                            value={row.nisn}
                            onChange={(e) =>
                              handleGridCellChange(rIdx, 'nisn', e.target.value)
                            }
                            onPaste={(e) => handleGridCellPaste(e, rIdx, 1)}
                            className="px-1.5 py-1.5 text-[11px] font-mono-tabular bg-white focus:bg-blue-50/40 focus:outline-none min-w-0"
                          />
                          <input
                            type="text"
                            placeholder="XI TKJ 1"
                            value={row.kelas}
                            onChange={(e) =>
                              handleGridCellChange(rIdx, 'kelas', e.target.value)
                            }
                            onPaste={(e) => handleGridCellPaste(e, rIdx, 2)}
                            className="px-1.5 py-1.5 text-[11px] bg-white focus:bg-blue-50/40 focus:outline-none min-w-0"
                          />
                          <input
                            type="text"
                            placeholder="Jurusan..."
                            value={row.konsentrasiKeahlian}
                            onChange={(e) =>
                              handleGridCellChange(
                                rIdx,
                                'konsentrasiKeahlian',
                                e.target.value
                              )
                            }
                            onPaste={(e) => handleGridCellPaste(e, rIdx, 3)}
                            className="px-1.5 py-1.5 text-[11px] bg-white focus:bg-blue-50/40 focus:outline-none min-w-0"
                          />
                          <input
                            type="text"
                            placeholder="PERINGKAT 1"
                            value={row.peringkat}
                            onChange={(e) =>
                              handleGridCellChange(rIdx, 'peringkat', e.target.value)
                            }
                            onPaste={(e) => handleGridCellPaste(e, rIdx, 4)}
                            className="px-1.5 py-1.5 text-[11px] bg-white focus:bg-blue-50/40 focus:outline-none min-w-0"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setGridRows((prev) => [
                          ...prev,
                          {
                            namaSiswa: '',
                            nisn: '',
                            kelas: '',
                            konsentrasiKeahlian: '',
                            peringkat: '',
                          },
                        ])
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-300 rounded cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      Baris
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleGridImport('append')}
                        className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Tambahkan
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGridImport('replace')}
                        className="px-2.5 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Ganti Semua
                      </button>
                    </div>
                  </div>
                  <p className="text-[10.5px] text-slate-500">
                    Tips: Anda juga bisa langsung Copy-Paste 5 kolom dari Excel/Sheets
                    ke dalam kotak tabel di atas.
                  </p>
                </div>
              ) : (
                <div>
                  <textarea
                    rows={4}
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    placeholder={
                      'Tempel (Copy-Paste) 5 kolom dari Excel / Google Sheets:\nNAMA_SISWA\tNISN\tKELAS\tKONSENTRASI_KEAHLIAN\tPERINGKAT'
                    }
                    className="w-full px-2.5 py-2 text-xs font-mono-tabular bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900 resize-y"
                  />
                  <div className="flex items-center justify-between gap-2 mt-2">
                    <span className="text-[11px] text-slate-500 font-mono-tabular">
                      {pasteText.trim()
                        ? `Terdeteksi ${parseStudentText(pasteText, true).records.length} baris siap impor`
                        : 'Mendukung Tab (Excel/Sheets), titik koma (;), atau koma (,).'}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={!pasteText.trim()}
                        onClick={() => handlePasteImport('append')}
                        className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-40 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Tambahkan
                      </button>
                      <button
                        type="button"
                        disabled={!pasteText.trim()}
                        onClick={() => handlePasteImport('replace')}
                        className="px-2.5 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-40 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Ganti Semua
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {importFeedback && (
                <div className="flex items-center justify-between gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-2.5 py-1.5">
                  <span>{importFeedback}</span>
                  <button
                    type="button"
                    onClick={() => setImportFeedback(null)}
                    className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Manual Add Student Form */}
            <form
              onSubmit={handleAddStudent}
              className="border border-slate-200 rounded-xl p-3 space-y-2.5 bg-white"
            >
              <div className="text-xs font-semibold text-slate-800">
                Tambah Siswa Manual
              </div>
              <div className="grid grid-cols-[1.35fr_0.9fr] gap-2">
                <input
                  type="text"
                  required
                  placeholder="NAMA_SISWA (contoh: Ahmad Fathurrohman)"
                  value={newStudent.namaSiswa}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, namaSiswa: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:border-slate-900"
                />
                <input
                  type="text"
                  placeholder="NISN (misal: 0084129301)"
                  value={newStudent.nisn}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, nisn: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:border-slate-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="KELAS (misal: XI TKJ 1)"
                  value={newStudent.kelas}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, kelas: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:border-slate-900"
                />
                <input
                  type="text"
                  placeholder="PERINGKAT (misal: PERINGKAT 1)"
                  value={newStudent.peringkat}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, peringkat: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:border-slate-900"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="KONSENTRASI_KEAHLIAN (misal: Teknik Komputer dan Jaringan)"
                  value={newStudent.konsentrasiKeahlian}
                  onChange={(e) =>
                    setNewStudent({
                      ...newStudent,
                      konsentrasiKeahlian: e.target.value,
                    })
                  }
                  className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:border-slate-900"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah
                </button>
              </div>
            </form>

            {/* Student List */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Daftar Penerima Piagam ({students.length})
                </span>
                {students.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onSetStudents([]);
                      onSelectStudent(0);
                    }}
                    className="text-xs text-rose-600 hover:text-rose-700 font-medium cursor-pointer"
                  >
                    Kosongkan Daftar
                  </button>
                )}
              </div>

              {students.length === 0 ? (
                <div className="text-center py-6 px-4 border border-dashed border-slate-300 rounded-xl bg-slate-50">
                  <p className="text-xs text-slate-600 font-medium">
                    Belum ada data siswa.
                  </p>
                  <button
                    type="button"
                    onClick={onLoadSampleStudents}
                    className="mt-2 px-3 py-1.5 text-xs font-semibold text-slate-900 bg-white border border-slate-300 hover:bg-slate-100 rounded-md cursor-pointer"
                  >
                    Muat Contoh Data SMKN 1 Sidayu
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden bg-white">
                  {students.map((stu, idx) => {
                    const isSelected = idx === activeStudentIndex;
                    const isEditing = editingId === stu.id && editDraft;

                    if (isEditing && editDraft) {
                      return (
                        <div key={stu.id} className="p-3 bg-slate-50 space-y-2">
                          <div className="grid grid-cols-[1.35fr_0.9fr] gap-2">
                            <input
                              type="text"
                              placeholder="Nama siswa"
                              value={editDraft.namaSiswa}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, namaSiswa: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-md bg-white"
                            />
                            <input
                              type="text"
                              placeholder="NISN"
                              value={editDraft.nisn}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, nisn: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-300 rounded-md bg-white"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={editDraft.kelas}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, kelas: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                            />
                            <input
                              type="text"
                              value={editDraft.peringkat}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, peringkat: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                            />
                          </div>
                          <input
                            type="text"
                            value={editDraft.konsentrasiKeahlian}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                konsentrasiKeahlian: e.target.value,
                              })
                            }
                            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(null);
                                setEditDraft(null);
                              }}
                              className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                            >
                              Batal
                            </button>
                            <button
                              type="button"
                              onClick={handleSaveEdit}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-slate-900 rounded-md cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Simpan
                            </button>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={stu.id}
                        onClick={() => onSelectStudent(idx)}
                        className={`px-3 py-2.5 flex items-start justify-between gap-2 cursor-pointer transition-colors ${
                          isSelected ? 'bg-slate-900 text-white' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[11px] font-mono-tabular shrink-0 ${
                                isSelected ? 'text-slate-300' : 'text-slate-400'
                              }`}
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <p className="text-xs font-semibold truncate">
                              {stu.namaSiswa}
                            </p>
                          </div>
                          <p
                            className={`text-[11px] mt-0.5 truncate pl-6 ${
                              isSelected ? 'text-slate-300' : 'text-slate-500'
                            }`}
                          >
                            {stu.nisn ? `NISN ${stu.nisn} · ` : ''}
                            {stu.kelas} · {stu.konsentrasiKeahlian} · {stu.peringkat}
                          </p>
                        </div>

                        <div
                          className="flex items-center gap-1 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(stu.id);
                              setEditDraft({ ...stu });
                            }}
                            className={`px-2 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                              isSelected
                                ? 'text-slate-200 hover:bg-white/15'
                                : 'text-slate-600 hover:bg-slate-200/70'
                            }`}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteStudent(stu.id, idx)}
                            aria-label={`Hapus ${stu.namaSiswa}`}
                            className={`p-1 rounded transition-colors cursor-pointer ${
                              isSelected
                                ? 'text-slate-300 hover:text-rose-300 hover:bg-white/10'
                                : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: DESAIN */}
        {activeTab === 'desain' && (
          <div className="space-y-5">
            {/* Theme Selector (8 Pure-SVG Themes) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-sm font-bold text-slate-900">
                  Tema Vektor Piagam ({CERTIFICATE_THEMES.length} Pilihan)
                </h2>
              </div>
              <p className="text-xs text-slate-500 mb-3">
                Bingkai & ornamen SVG murni tanpa gambar eksternal.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CERTIFICATE_THEMES.map((t) => {
                  const selected = visuals.theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onUpdateVisuals({ ...visuals, theme: t.id })}
                      className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                        selected
                          ? 'border-slate-900 bg-slate-900/5 ring-1 ring-slate-900'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex -space-x-1.5 shrink-0">
                          <span
                            className="w-5 h-5 rounded-full border border-white shadow-xs"
                            style={{ backgroundColor: t.primaryColor }}
                          />
                          <span
                            className="w-5 h-5 rounded-full border border-white shadow-xs"
                            style={{ backgroundColor: t.accentColor }}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {t.name}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {t.subtitle}
                          </p>
                        </div>
                      </div>
                      {selected && <Check className="w-3.5 h-3.5 text-slate-900 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Name Typography */}
            <div className="pt-4 border-t border-slate-200">
              <label className="block text-xs font-bold text-slate-900 mb-2">
                Gaya Huruf Nama Siswa (Auto-Shrink Aktif)
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateVisuals({ ...visuals, nameFont: 'serif' })}
                  className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                    visuals.nameFont === 'serif'
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                  }`}
                >
                  <p className="font-cert-serif font-bold text-xs truncate">Playfair</p>
                  <p
                    className={`text-[10.5px] mt-0.5 truncate ${
                      visuals.nameFont === 'serif' ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    Serif Formal
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateVisuals({ ...visuals, nameFont: 'script' })}
                  className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                    visuals.nameFont === 'script'
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                  }`}
                >
                  <p className="font-cert-script text-base leading-none truncate">
                    Great Vibes
                  </p>
                  <p
                    className={`text-[10.5px] mt-1 truncate ${
                      visuals.nameFont === 'script' ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    Kaligrafi
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateVisuals({ ...visuals, nameFont: 'sans' })}
                  className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                    visuals.nameFont === 'sans'
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                  }`}
                >
                  <p className="font-cert-sans font-extrabold text-xs truncate">
                    MONTSERRAT
                  </p>
                  <p
                    className={`text-[10.5px] mt-0.5 truncate ${
                      visuals.nameFont === 'sans' ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    Modern Tegas
                  </p>
                </button>
              </div>
            </div>

            {/* Ornamen Tambahan */}
            <div className="pt-4 border-t border-slate-200 space-y-2.5">
              <label className="block text-xs font-bold text-slate-900">
                Elemen Ornamen Piagam
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={visuals.showWatermark}
                    onChange={(e) =>
                      onUpdateVisuals({ ...visuals, showWatermark: e.target.checked })
                    }
                    className="rounded border-slate-300 accent-slate-900"
                  />
                  Pola Latar Halus
                </label>
                <label className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={visuals.showSeal}
                    onChange={(e) =>
                      onUpdateVisuals({ ...visuals, showSeal: e.target.checked })
                    }
                    className="rounded border-slate-300 accent-slate-900"
                  />
                  Medali Prestasi
                </label>
              </div>
              <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={visuals.showCenterLogoWatermark !== false}
                    onChange={(e) =>
                      onUpdateVisuals({
                        ...visuals,
                        showCenterLogoWatermark: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 accent-slate-900"
                  />
                  Logo SMK Transparan di Tengah Piagam
                </label>
                {visuals.showCenterLogoWatermark !== false && (
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-600 mb-1">
                      <span>Transparansi Logo Tengah</span>
                      <span className="font-mono-tabular">
                        {visuals.centerLogoOpacity ?? 10}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={25}
                      step={1}
                      value={visuals.centerLogoOpacity ?? 10}
                      onChange={(e) =>
                        onUpdateVisuals({
                          ...visuals,
                          centerLogoOpacity: Number(e.target.value),
                        })
                      }
                      className="w-full accent-slate-900"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Image Uploads */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="text-xs font-bold text-slate-900">
                Logo Instansi & Tanda Tangan Kepala Sekolah
              </h3>

              {/* Logo Kiri */}
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">
                    Logo Kiri (Pemprov / Tut Wuri)
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={visuals.showLeftLogo}
                      onChange={(e) =>
                        onUpdateVisuals({ ...visuals, showLeftLogo: e.target.checked })
                      }
                      className="rounded border-slate-300"
                    />
                    Tampilkan
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={leftLogoRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'leftLogoDataUrl')}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => leftLogoRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-md cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Unggah Logo Kiri
                  </button>
                  {visuals.leftLogoDataUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateVisuals({ ...visuals, leftLogoDataUrl: null })
                      }
                      className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      Gunakan Vektor Default
                    </button>
                  )}
                </div>
                {visuals.showLeftLogo && (
                  <div className="pt-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-600 mb-1">
                      <span>Ukuran Logo Kiri</span>
                      <span className="font-mono-tabular">
                        {visuals.leftLogoScale || 112}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={70}
                      max={160}
                      step={2}
                      value={visuals.leftLogoScale || 112}
                      onChange={(e) =>
                        onUpdateVisuals({
                          ...visuals,
                          leftLogoScale: Number(e.target.value),
                        })
                      }
                      className="w-full accent-slate-900"
                    />
                  </div>
                )}
              </div>

              {/* Logo Kanan */}
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">
                    Logo Kanan (SMK Negeri 1 Sidayu)
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={visuals.showRightLogo}
                      onChange={(e) =>
                        onUpdateVisuals({ ...visuals, showRightLogo: e.target.checked })
                      }
                      className="rounded border-slate-300"
                    />
                    Tampilkan
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={rightLogoRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'rightLogoDataUrl')}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => rightLogoRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-md cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Ganti Logo Kanan
                  </button>
                  {visuals.rightLogoDataUrl !== DEFAULT_RIGHT_LOGO_PATH && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateVisuals({
                          ...visuals,
                          rightLogoDataUrl: DEFAULT_RIGHT_LOGO_PATH,
                          showRightLogo: true,
                        })
                      }
                      className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      Logo SMKN 1 Sidayu
                    </button>
                  )}
                </div>
                {visuals.showRightLogo && (
                  <div className="pt-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-600 mb-1">
                      <span>Ukuran Logo Kanan</span>
                      <span className="font-mono-tabular">
                        {visuals.rightLogoScale || 100}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={70}
                      max={160}
                      step={2}
                      value={visuals.rightLogoScale || 100}
                      onChange={(e) =>
                        onUpdateVisuals({
                          ...visuals,
                          rightLogoScale: Number(e.target.value),
                        })
                      }
                      className="w-full accent-slate-900"
                    />
                  </div>
                )}
              </div>

              {/* TTD & Stempel */}
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">
                    Tanda Tangan & Stempel (PNG Transparan)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={signatureRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'signatureDataUrl')}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => signatureRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-md cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Unggah TTD / Stempel
                  </button>
                  {visuals.signatureDataUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateVisuals({ ...visuals, signatureDataUrl: null })
                      }
                      className="px-2.5 py-1.5 text-xs text-rose-600 hover:text-rose-700 cursor-pointer"
                    >
                      Hapus TTD
                    </button>
                  )}
                </div>
                {visuals.signatureDataUrl && (
                  <div className="pt-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-600 mb-1">
                      <span>Skala TTD & Stempel</span>
                      <span className="font-mono-tabular">{visuals.signatureScale}%</span>
                    </div>
                    <input
                      type="range"
                      min={60}
                      max={160}
                      step={5}
                      value={visuals.signatureScale}
                      onChange={(e) =>
                        onUpdateVisuals({
                          ...visuals,
                          signatureScale: Number(e.target.value),
                        })
                      }
                      className="w-full accent-slate-900"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CETAK A4 / F4 */}
        {activeTab === 'cetak' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Pengaturan Cetak A4 & F4 (Folio)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Mengatur dimensi kanvas pratinjau dan aturan @page cetak secara otomatis.
              </p>
            </div>

            {/* Ukuran Kertas Dinamis */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-800">
                Ukuran Kertas (Landscape)
              </label>
              <div className="grid grid-cols-1 gap-2">
                {(['A4', 'F4'] as PaperSize[]).map((sizeKey) => {
                  const spec = PAPER_SPECS[sizeKey];
                  const active = printConfig.paperSize === sizeKey;
                  return (
                    <button
                      key={sizeKey}
                      type="button"
                      onClick={() =>
                        onUpdatePrintConfig({ ...printConfig, paperSize: sizeKey })
                      }
                      className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold">{spec.label}</p>
                        <p
                          className={`text-[11px] font-mono-tabular mt-0.5 ${
                            active ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          @page size: {spec.widthMm}mm {spec.heightMm}mm
                        </p>
                      </div>
                      {active && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cakupan Cetak */}
            <div className="space-y-2 pt-3 border-t border-slate-200">
              <label className="block text-xs font-bold text-slate-800">
                Cakupan Halaman Cetak
              </label>
              <div className="space-y-1.5">
                {[
                  {
                    id: 'active' as const,
                    title: 'Cetak Piagam Aktif',
                    desc: `Hanya mencetak siswa #${students.length > 0 ? activeStudentIndex + 1 : 0} (1 halaman)`,
                  },
                  {
                    id: 'all' as const,
                    title: 'Cetak Semua Piagam (Bulk Print)',
                    desc: `Mencetak seluruh ${students.length} piagam terpisah per halaman`,
                  },
                  {
                    id: 'range' as const,
                    title: 'Cetak Rentang Nomor',
                    desc: 'Pilih nomor urut siswa mulai hingga selesai',
                  },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                      printConfig.scope === opt.id
                        ? 'border-slate-900 bg-slate-50'
                        : 'border-slate-200 hover:bg-slate-50/70'
                    }`}
                  >
                    <input
                      type="radio"
                      name="print-scope"
                      checked={printConfig.scope === opt.id}
                      onChange={() =>
                        onUpdatePrintConfig({ ...printConfig, scope: opt.id })
                      }
                      className="mt-0.5 accent-slate-900"
                    />
                    <div>
                      <p className="text-xs font-semibold text-slate-900">{opt.title}</p>
                      <p className="text-[11px] text-slate-500">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              {printConfig.scope === 'range' && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Dari Nomor
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, students.length)}
                      value={printConfig.rangeStart}
                      onChange={(e) =>
                        onUpdatePrintConfig({
                          ...printConfig,
                          rangeStart: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Sampai Nomor
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, students.length)}
                      value={printConfig.rangeEnd}
                      onChange={(e) =>
                        onUpdatePrintConfig({
                          ...printConfig,
                          rangeEnd: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-300 rounded-md"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Margin / Skala Cetak */}
            <div className="space-y-2 pt-3 border-t border-slate-200">
              <label className="block text-xs font-bold text-slate-800">
                Margin & Skala Printer
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePrintConfig({ ...printConfig, marginMode: 'full' })
                  }
                  className={`p-2.5 rounded-lg border text-left cursor-pointer ${
                    printConfig.marginMode === 'full'
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <p className="text-xs font-bold">Full Bleed (0 mm)</p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      printConfig.marginMode === 'full'
                        ? 'text-slate-300'
                        : 'text-slate-500'
                    }`}
                  >
                    PDF / Printer Borderless
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePrintConfig({ ...printConfig, marginMode: 'safe' })
                  }
                  className={`p-2.5 rounded-lg border text-left cursor-pointer ${
                    printConfig.marginMode === 'safe'
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <p className="text-xs font-bold">Margin Aman (5 mm)</p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      printConfig.marginMode === 'safe'
                        ? 'text-slate-300'
                        : 'text-slate-500'
                    }`}
                  >
                    Printer Rumahan / Kantor
                  </p>
                </button>
              </div>
            </div>

            {/* Print Actions */}
            <div className="pt-2 space-y-2">
              <button
                type="button"
                disabled={printableCount === 0}
                onClick={onPrint}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Cetak {printableCount} Piagam ({printConfig.paperSize})
              </button>

              {students.length > 0 && (
                <p className="text-[11px] text-slate-600 leading-snug">
                  Nama file saat disimpan PDF:{' '}
                  <span className="font-mono-tabular font-semibold text-slate-900 break-all">
                    {printFilename}.pdf
                  </span>
                </p>
              )}

              <button
                type="button"
                disabled={isExportingHtml}
                onClick={onDownloadStandaloneHtml}
                className="w-full py-2 px-4 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {isExportingHtml
                  ? 'Menyiapkan File HTML Mandiri...'
                  : 'Unduh File HTML Mandiri (.html)'}
              </button>
            </div>

            {/* Panduan Dialog Print */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs space-y-2">
              <p className="font-bold text-slate-900">
                Panduan Pengaturan Dialog Print Browser
              </p>
              <ol className="list-decimal list-inside space-y-1 text-slate-600 leading-relaxed">
                <li>
                  Pilih tujuan printer atau <strong>Save as PDF</strong>.
                </li>
                <li>
                  Pastikan <strong>Layout: Landscape</strong> dan ukuran kertas sesuai (
                  <strong>A4</strong> atau <strong>F4 / 215×330mm</strong>).
                </li>
                <li>
                  Buka <strong>More Settings</strong>: hilangkan centang{' '}
                  <strong>Headers and footers</strong> agar URL/tanggal browser tidak ikut
                  tercetak.
                </li>
                <li>
                  Centang <strong>Background graphics</strong> agar warna tema dan bingkai
                  vektor tampil utuh.
                </li>
              </ol>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
