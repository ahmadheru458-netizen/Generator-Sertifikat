import React, { useState } from 'react';
import {
  CERTIFICATE_THEMES,
  DEFAULT_RIGHT_LOGO_PATH,
  PAPER_SPECS,
} from '../constants';
import { InstitutionConfig, PaperSize, StudentRecord, VisualAssetsConfig } from '../types';
import { AutoShrinkText } from './AutoShrinkText';
import {
  CertificateSealSvg,
  CertificateThemeDecor,
  DefaultLeftCrestSvg,
} from './CertificateThemeDecor';

interface CertificateCanvasProps {
  institution: InstitutionConfig;
  student: StudentRecord;
  visuals: VisualAssetsConfig;
  paperSize: PaperSize;
  studentIndex?: number;
}

export const CertificateCanvas: React.FC<CertificateCanvasProps> = ({
  institution,
  student,
  visuals,
  paperSize,
  studentIndex = 0,
}) => {
  const [rightLogoFailed, setRightLogoFailed] = useState(false);
  const [centerLogoFailed, setCenterLogoFailed] = useState(false);

  const paper = PAPER_SPECS[paperSize] ?? PAPER_SPECS.A4;
  const theme =
    CERTIFICATE_THEMES.find((t) => t.id === visuals.theme) ?? CERTIFICATE_THEMES[0];

  const rawNomor = institution.nomorSurat || '421.5/ ... /101.6.24/2026';
  const formattedNomor = rawNomor.replace(
    /\{NO\}/gi,
    String(studentIndex + 1).padStart(3, '0')
  );

  const badgeBg = `linear-gradient(90deg, ${theme.primaryColor} 0%, ${theme.accentColor} 180%)`;

  const nameFontClass =
    visuals.nameFont === 'script'
      ? 'font-cert-script font-normal'
      : visuals.nameFont === 'sans'
      ? 'font-cert-sans font-extrabold uppercase tracking-[0.03em]'
      : 'font-cert-serif font-bold tracking-tight';

  const nameMaxSize =
    visuals.nameFont === 'script' ? 48 : visuals.nameFont === 'sans' ? 30 : 36;

  return (
    <div
      className="relative overflow-hidden select-none"
      style={{
        width: `${paper.widthPx}px`,
        height: `${paper.heightPx}px`,
        backgroundColor: theme.paperBg,
        color: theme.textColor,
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      }}
    >
      {/* Optional subtle guilloche dot texture */}
      {visuals.showWatermark && (
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.035]"
          style={{
            backgroundImage: `radial-gradient(${theme.primaryColor} 1px, transparent 1px)`,
            backgroundSize: '22px 22px',
          }}
        />
      )}

      {/* Large Transparent Center SMK Logo Watermark */}
      {visuals.showCenterLogoWatermark !== false && !centerLogoFailed && (
        <div
          className="absolute inset-0 pointer-events-none flex items-center justify-center pt-[64px] z-[1]"
          aria-hidden="true"
        >
          <img
            src={visuals.rightLogoDataUrl || DEFAULT_RIGHT_LOGO_PATH}
            alt=""
            onError={() => setCenterLogoFailed(true)}
            className="w-[380px] h-[380px] object-contain select-none"
            style={{
              opacity: (visuals.centerLogoOpacity ?? 10) / 100,
            }}
          />
        </div>
      )}

      {/* Vector Frame & Corner Ornaments */}
      <CertificateThemeDecor
        theme={visuals.theme}
        width={paper.widthPx}
        height={paper.heightPx}
      />

      {/* Main Content Grid */}
      <div className="relative z-10 w-full h-full px-[76px] py-[42px] flex flex-col justify-between">
        {/* TOP: KOP SURAT + LOGOS */}
        <header className="w-full">
          <div
            className="flex items-center justify-between gap-6 pb-2.5 border-b-2"
            style={{ borderColor: theme.primaryColor }}
          >
            {/* Left Logo */}
            <div className="w-[88px] h-[88px] flex items-center justify-center shrink-0">
              {visuals.showLeftLogo ? (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{
                    transform: `scale(${(visuals.leftLogoScale || 112) / 100})`,
                  }}
                >
                  {visuals.leftLogoDataUrl ? (
                    <img
                      src={visuals.leftLogoDataUrl}
                      alt="Logo Kiri Instansi"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <DefaultLeftCrestSvg
                      primary={theme.primaryColor}
                      accent={theme.accentColor}
                    />
                  )}
                </div>
              ) : null}
            </div>

            {/* Center Institution Kop */}
            <div className="flex-1 text-center leading-tight px-2">
              <p
                className="font-cert-sans text-[13px] font-semibold tracking-[0.18em] uppercase"
                style={{ color: theme.textColor }}
              >
                {institution.kopBaris1 || 'PEMERINTAH PROVINSI JAWA TIMUR'}
              </p>
              <p
                className="font-cert-sans text-[13px] font-semibold tracking-[0.22em] uppercase mt-0.5"
                style={{ color: theme.textColor }}
              >
                {institution.kopBaris2 || 'DINAS PENDIDIKAN'}
              </p>
              <h2
                className="font-cert-sans text-[22px] font-extrabold tracking-[0.12em] uppercase mt-0.5"
                style={{ color: theme.primaryColor }}
              >
                {institution.namaSekolah || 'SMK NEGERI 1 SIDAYU'}
              </h2>
              {institution.kopBaris4 && (
                <p
                  className="font-cert-sans text-[10.5px] font-medium tracking-[0.02em] mt-1"
                  style={{ color: theme.textColor }}
                >
                  {institution.kopBaris4}
                </p>
              )}
              {institution.kopBaris5 && (
                <p
                  className="font-cert-sans text-[10px] font-normal tracking-[0.01em] mt-0.5 text-slate-600"
                >
                  {institution.kopBaris5}
                </p>
              )}
            </div>

            {/* Right Logo (SMKN 1 Sidayu default with resilient fallback) */}
            <div className="w-[88px] h-[88px] flex items-center justify-center shrink-0">
              {visuals.showRightLogo ? (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{
                    transform: `scale(${(visuals.rightLogoScale || 100) / 100})`,
                  }}
                >
                  {visuals.rightLogoDataUrl && !rightLogoFailed ? (
                    <img
                      src={visuals.rightLogoDataUrl}
                      alt="Logo SMK Negeri 1 Sidayu"
                      onError={() => setRightLogoFailed(true)}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <DefaultLeftCrestSvg
                      primary={theme.primaryColor}
                      accent={theme.accentColor}
                    />
                  )}
                </div>
              ) : null}
            </div>
          </div>
          <div
            className="w-full h-[2px] mt-[3px]"
            style={{ backgroundColor: theme.accentColor }}
          />
        </header>

        {/* CENTER: CERTIFICATE TITLE, RECIPIENT, MAJOR, RANK */}
        <main className="flex-1 flex flex-col items-center justify-center text-center py-2 px-4">
          <h1
            className="font-cert-serif font-extrabold uppercase tracking-[0.14em] text-[32px] leading-none"
            style={{ color: theme.primaryColor }}
          >
            {institution.judulPiagam || 'PIAGAM PENGHARGAAN'}
          </h1>

          <p className="font-cert-sans text-[13px] font-medium tracking-[0.06em] mt-2 text-slate-700">
            Nomor : {formattedNomor}
          </p>

          <p className="font-cert-sans text-[13.5px] font-medium text-slate-600 mt-4 mb-1">
            Diberikan dengan bangga kepada :
          </p>

          <div className="w-full max-w-[820px] px-4 py-1">
            <AutoShrinkText
              text={student.namaSiswa || 'Nama Siswa'}
              maxFontSize={nameMaxSize}
              minFontSize={16}
              className={nameFontClass}
              style={{ color: theme.primaryColor }}
            />
          </div>

          <div className="flex items-center justify-center gap-3 w-[440px] max-w-[80%] mt-0.5 mb-2.5">
            <div
              className="flex-1 h-[1.5px]"
              style={{ backgroundColor: theme.accentColor }}
            />
            <div
              className="w-2 h-2 rotate-45"
              style={{ backgroundColor: theme.primaryColor }}
            />
            <div
              className="flex-1 h-[1.5px]"
              style={{ backgroundColor: theme.accentColor }}
            />
          </div>

          <div className="w-full max-w-[780px] flex flex-col items-center gap-1">
            {student.nisn?.trim() && (
              <p className="font-cert-sans text-[13.5px] font-semibold tracking-[0.08em] text-slate-700 uppercase">
                NISN :{' '}
                <span style={{ color: theme.primaryColor }}>{student.nisn.trim()}</span>
              </p>
            )}
            <p className="font-cert-sans text-[14px] font-semibold tracking-[0.05em] text-slate-700 uppercase">
              Kelas : <span style={{ color: theme.primaryColor }}>{student.kelas || '-'}</span>
            </p>
            <div className="w-full max-w-[720px] px-2">
              <AutoShrinkText
                text={`Konsentrasi Keahlian : ${student.konsentrasiKeahlian || '-'}`}
                maxFontSize={15}
                minFontSize={10}
                className="font-cert-sans font-semibold tracking-[0.06em] uppercase text-slate-700"
              />
            </div>
          </div>

          <div className="mt-3.5 mb-2.5 flex items-center justify-center">
            <div
              className="px-10 py-2 relative flex items-center justify-center shadow-sm print:shadow-none"
              style={{
                backgroundColor: theme.primaryColor,
                backgroundImage: badgeBg,
                border: `1.5px solid ${theme.accentColor}`,
                borderRadius:
                  visuals.theme === 'royal-cyan' ||
                  visuals.theme === 'teal-amber' ||
                  visuals.theme === 'slate-copper'
                    ? '4px'
                    : '2px',
              }}
            >
              <span className="font-cert-sans text-[15px] font-bold tracking-[0.16em] uppercase text-white">
                {student.peringkat || 'PERINGKAT 1'}
              </span>
            </div>
          </div>

          <p className="font-cert-sans text-[14px] leading-relaxed text-slate-700 max-w-[740px] text-balance mt-1">
            {institution.keteranganKegiatan ||
              'Atas capaian prestasi akademik terbaik yang diraih pada Penilaian Akhir Semester Ganjil Tahun Ajaran 2026/2027.'}
          </p>
        </main>

        {/* BOTTOM: SEAL + SIGNATURE BLOCK */}
        <footer className="w-full flex items-end justify-between pt-2">
          <div className="flex items-center gap-4 pl-2 pb-1">
            {visuals.showSeal ? (
              <>
                <CertificateSealSvg theme={visuals.theme} />
                <div className="text-left leading-snug">
                  <p
                    className="font-cert-sans text-[10.5px] font-bold tracking-[0.14em] uppercase"
                    style={{ color: theme.primaryColor }}
                  >
                    TERVERIFIKASI RESMI
                  </p>
                  <p className="font-cert-sans text-[10px] text-slate-500 mt-0.5">
                    {institution.namaSekolah || 'SMK NEGERI 1 SIDAYU'}
                  </p>
                </div>
              </>
            ) : null}
          </div>

          <div className="w-[330px] text-left font-cert-sans text-[12.5px] leading-snug relative pr-2">
            <p className="text-slate-700">
              {institution.tempatTanggal || 'Gresik, 18 Desember 2026'}
            </p>
            <p className="font-semibold mt-0.5" style={{ color: theme.primaryColor }}>
              Kepala {institution.namaSekolah || 'SMK Negeri 1 Sidayu'},
            </p>

            <div className="relative h-[68px] w-full flex items-center justify-start my-1">
              {visuals.signatureDataUrl ? (
                <img
                  src={visuals.signatureDataUrl}
                  alt="Tanda Tangan dan Stempel Kepala Sekolah"
                  className="max-h-full object-contain origin-left"
                  style={{
                    transform: `scale(${(visuals.signatureScale || 100) / 100})`,
                  }}
                />
              ) : null}
            </div>

            <p
              className="font-bold underline underline-offset-4 decoration-1"
              style={{ color: theme.primaryColor }}
            >
              {institution.namaKepsek || 'Arni Sulistyowati, S.Pd., M.Pd.'}
            </p>
            <p className="text-[11.5px] text-slate-700 mt-0.5">
              {institution.pangkatGolongan || 'Pembina Utama Muda, IV/c'}
            </p>
            <p className="text-[11.5px] text-slate-700 font-medium">
              NIP {institution.nip || '19720831 199702 2 004'}
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};
