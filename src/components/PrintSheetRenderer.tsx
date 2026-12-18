import React, { useEffect } from 'react';
import { CERTIFICATE_THEMES, PAPER_SPECS } from '../constants';
import {
  InstitutionConfig,
  PrintConfig,
  StudentRecord,
  VisualAssetsConfig,
} from '../types';
import { CertificateCanvas } from './CertificateCanvas';

interface PrintSheetRendererProps {
  institution: InstitutionConfig;
  students: StudentRecord[];
  activeStudentIndex: number;
  visuals: VisualAssetsConfig;
  printConfig: PrintConfig;
}

export const PrintSheetRenderer: React.FC<PrintSheetRendererProps> = ({
  institution,
  students,
  activeStudentIndex,
  visuals,
  printConfig,
}) => {
  const paper = PAPER_SPECS[printConfig.paperSize] ?? PAPER_SPECS.A4;
  const theme =
    CERTIFICATE_THEMES.find((t) => t.id === visuals.theme) ?? CERTIFICATE_THEMES[0];

  useEffect(() => {
    const styleId = 'dynamic-print-page-rule';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `
      @media print {
        @page {
          size: ${paper.widthMm}mm ${paper.heightMm}mm;
          margin: 0mm;
        }
      }
    `;
  }, [paper.widthMm, paper.heightMm]);

  const printableItems: { student: StudentRecord; originalIndex: number }[] = (() => {
    if (students.length === 0) return [];
    if (printConfig.scope === 'active') {
      const idx = Math.max(0, Math.min(students.length - 1, activeStudentIndex));
      return [{ student: students[idx], originalIndex: idx }];
    }
    if (printConfig.scope === 'all') {
      return students.map((student, idx) => ({ student, originalIndex: idx }));
    }
    const start = Math.max(1, Math.min(students.length, printConfig.rangeStart || 1));
    const end = Math.max(start, Math.min(students.length, printConfig.rangeEnd || students.length));
    return students
      .slice(start - 1, end)
      .map((student, offset) => ({ student, originalIndex: start - 1 + offset }));
  })();

  const isSafeMargin = printConfig.marginMode === 'safe';
  const safeScale = isSafeMargin
    ? Math.min(
        (paper.widthMm - 10) / paper.widthMm,
        (paper.heightMm - 10) / paper.heightMm
      )
    : 1;

  return (
    <div className="print-only-root" aria-hidden="true">
      {printableItems.map(({ student, originalIndex }) => (
        <div
          key={`${student.id}-${originalIndex}`}
          className="print-page-wrapper"
          style={{
            width: `${paper.widthMm}mm`,
            height: `${paper.heightMm - 0.15}mm`,
            backgroundColor: isSafeMargin ? '#ffffff' : theme.paperBg,
            WebkitPrintColorAdjust: 'exact',
            printColorAdjust: 'exact',
          }}
        >
          <div
            style={{
              width: `${paper.widthPx}px`,
              height: `${paper.heightPx}px`,
              ...(isSafeMargin
                ? {
                    transform: `scale(${safeScale})`,
                    transformOrigin: 'center center',
                  }
                : {}),
            }}
          >
            <CertificateCanvas
              institution={institution}
              student={student}
              visuals={visuals}
              paperSize={printConfig.paperSize}
              studentIndex={originalIndex}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
