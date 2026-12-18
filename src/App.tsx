import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Printer } from 'lucide-react';
import { CertificateCanvas } from './components/CertificateCanvas';
import { ControlPanel } from './components/ControlPanel';
import { PrintSheetRenderer } from './components/PrintSheetRenderer';
import {
  buildPrintFilename,
  DEFAULT_DOCUMENT_TITLE,
  DEFAULT_INSTITUTION,
  DEFAULT_PRINT_CONFIG,
  DEFAULT_VISUAL_ASSETS,
  PAPER_SPECS,
  SAMPLE_STUDENTS,
} from './constants';
import {
  ControlTab,
  InstitutionConfig,
  PaperSize,
  PrintConfig,
  StudentRecord,
  VisualAssetsConfig,
} from './types';
import { exportStandaloneHtmlFile } from './utils/standaloneHtmlExport';

const STORAGE_KEY = 'smkn1_sidayu_piagam_state_v1';

interface PersistedState {
  institution: InstitutionConfig;
  students: StudentRecord[];
  visuals: VisualAssetsConfig;
  printConfig: PrintConfig;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const validPaper =
        parsed.printConfig?.paperSize === 'F4' ? 'F4' : 'A4';
      const mergedInst = { ...DEFAULT_INSTITUTION, ...(parsed.institution || {}) };
      if (
        mergedInst.keteranganKegiatan ===
        'Atas prestasinya dalam Penilaian Akhir Semester / Tahun Ajaran 2026/2027'
      ) {
        mergedInst.keteranganKegiatan = DEFAULT_INSTITUTION.keteranganKegiatan;
      }
      const sampleNisnById = new Map(SAMPLE_STUDENTS.map((s) => [s.id, s.nisn]));
      const normalizedStudents =
        Array.isArray(parsed.students) && parsed.students.length > 0
          ? parsed.students.map((s) => ({
              ...s,
              nisn:
                typeof s.nisn === 'string' && s.nisn.length > 0
                  ? s.nisn
                  : sampleNisnById.get(s.id) ?? '',
            }))
          : SAMPLE_STUDENTS;
      return {
        institution: mergedInst,
        students: normalizedStudents,
        visuals: { ...DEFAULT_VISUAL_ASSETS, ...(parsed.visuals || {}) },
        printConfig: {
          ...DEFAULT_PRINT_CONFIG,
          ...(parsed.printConfig || {}),
          paperSize: validPaper,
        },
      };
    }
  } catch {
    // Fallback cleanly to defaults
  }
  return {
    institution: DEFAULT_INSTITUTION,
    students: SAMPLE_STUDENTS,
    visuals: DEFAULT_VISUAL_ASSETS,
    printConfig: DEFAULT_PRINT_CONFIG,
  };
}

export default function App() {
  const initial = loadInitialState();

  const [activeTab, setActiveTab] = useState<ControlTab>('instansi');
  const [institution, setInstitution] = useState<InstitutionConfig>(initial.institution);
  const [students, setStudents] = useState<StudentRecord[]>(initial.students);
  const [activeStudentIndex, setActiveStudentIndex] = useState<number>(0);
  const [visuals, setVisuals] = useState<VisualAssetsConfig>(initial.visuals);
  const [printConfig, setPrintConfig] = useState<PrintConfig>(initial.printConfig);
  const [isExportingHtml, setIsExportingHtml] = useState(false);

  const previewContainerRef = useRef<HTMLDivElement>(null);
  const [previewScale, setPreviewScale] = useState<number>(0.72);

  const paper = PAPER_SPECS[printConfig.paperSize] ?? PAPER_SPECS.A4;

  // Persist locally so school settings & uploaded logos remain across refreshes
  useEffect(() => {
    try {
      const payload: PersistedState = {
        institution,
        students,
        visuals,
        printConfig,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota exceeded on large images
    }
  }, [institution, students, visuals, printConfig]);

  // Responsive Live Preview Scaling (handles both desktop split-height and stacked mobile width)
  const computePreviewScale = useCallback(() => {
    const container = previewContainerRef.current;
    if (!container) return;
    const isDesktop = window.innerWidth >= 1024;
    const padX = isDesktop ? 48 : 24;
    const availW = Math.max(260, container.clientWidth - padX);
    if (!isDesktop) {
      const nextScale = Math.min(availW / paper.widthPx, 0.95);
      setPreviewScale(Math.max(0.22, nextScale));
      return;
    }
    const padY = 48;
    const availH = Math.max(240, container.clientHeight - padY);
    const nextScale = Math.min(availW / paper.widthPx, availH / paper.heightPx, 1.05);
    setPreviewScale(Math.max(0.24, nextScale));
  }, [paper.widthPx, paper.heightPx]);

  useEffect(() => {
    computePreviewScale();
    const el = previewContainerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => computePreviewScale());
    ro.observe(el);
    window.addEventListener('resize', computePreviewScale);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', computePreviewScale);
    };
  }, [computePreviewScale]);

  const activeStudent: StudentRecord =
    students[activeStudentIndex] ?? {
      id: 'empty-fallback',
      namaSiswa: 'Belum Ada Data Siswa',
      nisn: '',
      kelas: '-',
      konsentrasiKeahlian: 'Silakan tambahkan siswa pada tab Data Siswa',
      peringkat: 'PERINGKAT 1',
    };

  const printFilename = buildPrintFilename(students, activeStudentIndex, printConfig);

  useEffect(() => {
    const handleBeforePrint = () => {
      document.title = printFilename;
    };
    const handleAfterPrint = () => {
      document.title = DEFAULT_DOCUMENT_TITLE;
    };
    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [printFilename]);

  const handlePrevStudent = () => {
    if (students.length === 0) return;
    setActiveStudentIndex((prev) => (prev - 1 + students.length) % students.length);
  };

  const handleNextStudent = () => {
    if (students.length === 0) return;
    setActiveStudentIndex((prev) => (prev + 1) % students.length);
  };

  const handlePrint = () => {
    document.title = printFilename;
    window.print();
  };

  const handleDownloadStandaloneHtml = async () => {
    setIsExportingHtml(true);
    try {
      await exportStandaloneHtmlFile({
        institution,
        students,
        visuals,
        printConfig,
      });
    } finally {
      setIsExportingHtml(false);
    }
  };

  const handlePaperQuickSwitch = (size: PaperSize) => {
    setPrintConfig((prev) => ({ ...prev, paperSize: size }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900 font-ui">
      {/* Top Application Bar (3-zone contract, hidden on print) */}
      <header className="no-print h-[57px] bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-6 shrink-0 z-20">
        {/* Zone 1: Wordmark */}
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-sm lg:text-base font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
            Generator Piagam Penghargaan · SMK Negeri 1 Sidayu
          </span>
        </div>

        {/* Zone 2: Quick Paper Switcher (A4 / F4) */}
        <div className="hidden md:flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          {(['A4', 'F4'] as PaperSize[]).map((size) => {
            const active = printConfig.paperSize === size;
            return (
              <button
                key={size}
                type="button"
                onClick={() => handlePaperQuickSwitch(size)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {size === 'A4' ? 'A4 Landscape' : 'F4 / Folio'}
              </button>
            );
          })}
        </div>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isExportingHtml}
            onClick={handleDownloadStandaloneHtml}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Unduh aplikasi dalam 1 file HTML mandiri"
          >
            <Download className="w-3.5 h-3.5" />
            <span>HTML Mandiri</span>
          </button>
          <button
            type="button"
            disabled={students.length === 0}
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Piagam</span>
          </button>
        </div>
      </header>

      {/* Main Two-Panel Workspace (hidden on print) */}
      <div className="no-print flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Left Panel: Controls with 4 Tabs */}
        <ControlPanel
          activeTab={activeTab}
          onTabChange={setActiveTab}
          institution={institution}
          onUpdateInstitution={setInstitution}
          onResetInstitution={() => setInstitution(DEFAULT_INSTITUTION)}
          students={students}
          activeStudentIndex={activeStudentIndex}
          onSelectStudent={setActiveStudentIndex}
          onSetStudents={(next) => {
            setStudents(next);
            setPrintConfig((prev) => ({
              ...prev,
              rangeEnd: Math.max(1, next.length),
            }));
          }}
          onLoadSampleStudents={() => {
            setStudents(SAMPLE_STUDENTS);
            setActiveStudentIndex(0);
            setPrintConfig((prev) => ({
              ...prev,
              rangeStart: 1,
              rangeEnd: SAMPLE_STUDENTS.length,
            }));
          }}
          visuals={visuals}
          onUpdateVisuals={setVisuals}
          printConfig={printConfig}
          onUpdatePrintConfig={setPrintConfig}
          onPrint={handlePrint}
          onDownloadStandaloneHtml={handleDownloadStandaloneHtml}
          isExportingHtml={isExportingHtml}
        />

        {/* Right Panel: Live Preview Area */}
        <main className="flex-1 flex flex-col min-w-0 bg-[#E8EDF3] lg:h-[calc(100vh-57px)]">
          {/* Preview Navigation & Paper Readout Strip */}
          <div className="px-4 py-2.5 bg-white/80 backdrop-blur-xs border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={students.length <= 1}
                onClick={handlePrevStudent}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-40 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Sebelumnya
              </button>
              <span className="text-xs font-mono-tabular font-semibold text-slate-700 px-2">
                {students.length > 0
                  ? `${activeStudentIndex + 1} / ${students.length}`
                  : '0 / 0'}
              </span>
              <button
                type="button"
                disabled={students.length <= 1}
                onClick={handleNextStudent}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-40 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Berikutnya
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 font-mono-tabular">
              <span>{paper.shortLabel}</span>
              <span aria-hidden="true">·</span>
              <span>
                {printConfig.marginMode === 'safe' ? 'Margin 5 mm' : 'Full Bleed 0 mm'}
              </span>
              <span aria-hidden="true">·</span>
              <span>Skala {Math.round(previewScale * 100)}%</span>
            </div>
          </div>

          {/* Scaled Certificate Stage */}
          <div
            ref={previewContainerRef}
            className="flex-1 flex items-center justify-center p-4 lg:p-6 overflow-hidden"
          >
            <div
              className="relative shadow-[0_20px_50px_rgba(15,23,42,0.18)] ring-1 ring-slate-900/10 bg-white transition-all duration-150"
              style={{
                width: `${paper.widthPx * previewScale}px`,
                height: `${paper.heightPx * previewScale}px`,
              }}
            >
              <div
                style={{
                  width: `${paper.widthPx}px`,
                  height: `${paper.heightPx}px`,
                  transform: `scale(${previewScale})`,
                  transformOrigin: 'top left',
                }}
              >
                <CertificateCanvas
                  institution={institution}
                  student={activeStudent}
                  visuals={visuals}
                  paperSize={printConfig.paperSize}
                  studentIndex={activeStudentIndex}
                />
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Dedicated Multi-Page Print Output Container */}
      <PrintSheetRenderer
        institution={institution}
        students={students}
        activeStudentIndex={activeStudentIndex}
        visuals={visuals}
        printConfig={printConfig}
      />
    </div>
  );
}
