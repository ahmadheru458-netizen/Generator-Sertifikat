import React from 'react';
import { CERTIFICATE_THEMES } from '../constants';
import { ThemeId } from '../types';

export const DefaultLeftCrestSvg: React.FC<{ primary: string; accent: string }> = ({
  primary,
  accent,
}) => (
  <svg
    viewBox="0 0 100 108"
    className="w-full h-full"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Lambang Pendidikan"
  >
    <path
      d="M50 4L90 18V54C90 77 73 95 50 104C27 95 10 77 10 54V18L50 4Z"
      fill={primary}
      stroke={accent}
      strokeWidth="3.5"
    />
    <path
      d="M50 12L82 23V53C82 72 68 87 50 95C32 87 18 72 18 53V23L50 12Z"
      fill="none"
      stroke={accent}
      strokeWidth="1.4"
      strokeOpacity="0.7"
    />
    <path
      d="M50 22L52.8 29.2L60.5 29.6L54.5 34.4L56.5 41.8L50 37.6L43.5 41.8L45.5 34.4L39.5 29.6L47.2 29.2L50 22Z"
      fill={accent}
    />
    <path
      d="M27 52C35 49 43 51 50 56C57 51 65 49 73 52V71C65 68 57 70 50 75C43 70 35 68 27 71V52Z"
      fill="#FFFFFF"
      fillOpacity="0.95"
    />
    <line x1="50" y1="56" x2="50" y2="75" stroke={primary} strokeWidth="2" />
    <path
      d="M50 43C52 46 53 48 51.5 51H48.5C47 48 48 46 50 43Z"
      fill={accent}
    />
  </svg>
);

export const CertificateSealSvg: React.FC<{ theme: ThemeId }> = ({ theme }) => {
  const spec = CERTIFICATE_THEMES.find((t) => t.id === theme) ?? CERTIFICATE_THEMES[0];

  return (
    <svg
      viewBox="0 0 120 120"
      className="w-[86px] h-[86px]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M40 82L32 114L47 104L56 114L54 84Z" fill={spec.primaryColor} fillOpacity="0.9" />
      <path d="M80 82L88 114L73 104L64 114L66 84Z" fill={spec.accentColor} fillOpacity="0.92" />
      <circle cx="60" cy="54" r="36" fill={spec.accentColor} />
      <circle
        cx="60"
        cy="54"
        r="31"
        fill="#FFFFFF"
        fillOpacity="0.18"
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeDasharray="3 2.5"
      />
      <circle cx="60" cy="54" r="24" fill={spec.primaryColor} />
      <path
        d="M60 39L63.5 47.5L72.6 48.2L65.7 54.1L67.8 63L60 58.2L52.2 63L54.3 54.1L47.4 48.2L56.5 47.5L60 39Z"
        fill={spec.accentColor}
      />
      <text
        x="60"
        y="71"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="5.8"
        fontWeight="700"
        letterSpacing="1.2"
        fontFamily="Montserrat, sans-serif"
      >
        PRESTASI
      </text>
    </svg>
  );
};

interface ThemeDecorProps {
  theme: ThemeId;
  width: number;
  height: number;
}

export const CertificateThemeDecor: React.FC<ThemeDecorProps> = ({ theme, width, height }) => {
  if (theme === 'navy-gold') {
    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="navyGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D6A954" />
            <stop offset="50%" stopColor="#B8862D" />
            <stop offset="100%" stopColor="#E4BE74" />
          </linearGradient>
        </defs>
        <rect x="18" y="18" width={width - 36} height={height - 36} fill="none" stroke="#0F2347" strokeWidth="6" />
        <rect x="27" y="27" width={width - 54} height={height - 54} fill="none" stroke="url(#navyGoldGrad)" strokeWidth="2.5" />
        <rect x="35" y="35" width={width - 70} height={height - 70} fill="none" stroke="#0F2347" strokeWidth="0.9" strokeOpacity="0.45" />
        <path d="M18 18H116L94 40H40V94L18 116V18Z" fill="#0F2347" />
        <path d="M27 27H98L87 38H38V87L27 98V27Z" fill="url(#navyGoldGrad)" />
        <path d={`M${width - 18} 18H${width - 116}L${width - 94} 40H${width - 40}V94L${width - 18} 116V18Z`} fill="#0F2347" />
        <path d={`M${width - 27} 27H${width - 98}L${width - 87} 38H${width - 38}V87L${width - 27} 98V27Z`} fill="url(#navyGoldGrad)" />
        <path d={`M18 ${height - 18}H116L94 ${height - 40}H40V${height - 94}L18 ${height - 116}V${height - 18}Z`} fill="#0F2347" />
        <path d={`M27 ${height - 27}H98L87 ${height - 38}H38V${height - 87}L27 ${height - 98}V${height - 27}Z`} fill="url(#navyGoldGrad)" />
        <path d={`M${width - 18} ${height - 18}H${width - 116}L${width - 94} ${height - 40}H${width - 40}V${height - 94}L${width - 18} ${height - 116}V${height - 18}Z`} fill="#0F2347" />
        <path d={`M${width - 27} ${height - 27}H${width - 98}L${width - 87} ${height - 38}H${width - 38}V${height - 87}L${width - 27} ${height - 98}V${height - 27}Z`} fill="url(#navyGoldGrad)" />
        <polygon points={`${width / 2},21 ${width / 2 + 12},27 ${width / 2},33 ${width / 2 - 12},27`} fill="#0F2347" stroke="#C6973F" strokeWidth="1.2" />
        <polygon points={`${width / 2},${height - 21} ${width / 2 + 12},${height - 27} ${width / 2},${height - 33} ${width / 2 - 12},${height - 27}`} fill="#0F2347" stroke="#C6973F" strokeWidth="1.2" />
      </svg>
    );
  }

  if (theme === 'emerald-gold') {
    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="emeraldGoldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#B88B2E" />
            <stop offset="50%" stopColor="#E6C36B" />
            <stop offset="100%" stopColor="#B88B2E" />
          </linearGradient>
        </defs>
        <rect x="16" y="16" width={width - 32} height={height - 32} fill="none" stroke="#0C3B2E" strokeWidth="10" />
        <rect x="26" y="26" width={width - 52} height={height - 52} fill="none" stroke="url(#emeraldGoldGrad)" strokeWidth="2.4" />
        <rect x="33" y="33" width={width - 66} height={height - 66} fill="none" stroke="#0C3B2E" strokeWidth="1.2" strokeDasharray="6 3" strokeOpacity="0.55" />
        {[
          { cx: 36, cy: 36 },
          { cx: width - 36, cy: 36 },
          { cx: 36, cy: height - 36 },
          { cx: width - 36, cy: height - 36 },
        ].map((pt, idx) => (
          <g key={idx}>
            <circle cx={pt.cx} cy={pt.cy} r="18" fill="#0C3B2E" stroke="#E6C36B" strokeWidth="2" />
            <circle cx={pt.cx} cy={pt.cy} r="10" fill="#E6C36B" />
            <circle cx={pt.cx} cy={pt.cy} r="4.5" fill="#0C3B2E" />
          </g>
        ))}
        <rect x="20" y={height / 2 - 70} width="4" height="140" fill="#E6C36B" />
        <rect x={width - 24} y={height / 2 - 70} width="4" height="140" fill="#E6C36B" />
      </svg>
    );
  }

  if (theme === 'royal-cyan') {
    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="20" y="20" width={width - 40} height={height - 40} fill="none" stroke="#153B8B" strokeWidth="3" />
        <rect x="29" y="29" width={width - 58} height={height - 58} fill="none" stroke="#0284C7" strokeWidth="1" strokeOpacity="0.55" />
        <polygon points="0,0 210,0 135,44 0,44" fill="#153B8B" />
        <polygon points="0,44 135,44 108,58 0,58" fill="#06B6D4" />
        <polygon points={`${width},0 ${width - 140},0 ${width - 90},26 ${width},26`} fill="#0284C7" />
        <polygon points={`${width},${height} ${width - 240},${height} ${width - 165},${height - 44} ${width},${height - 44}`} fill="#153B8B" />
        <polygon points={`${width},${height - 44} ${width - 165},${height - 44} ${width - 135},${height - 58} ${width},${height - 58}`} fill="#06B6D4" />
        <polygon points={`0,${height} 135,${height} 95,${height - 24} 0,${height - 24}`} fill="#0284C7" />
        <path d={`M${width - 56} 44H${width - 36}V64`} stroke="#06B6D4" strokeWidth="2.5" fill="none" />
        <path d={`M36 ${height - 64}V${height - 36}H56`} stroke="#06B6D4" strokeWidth="2.5" fill="none" />
      </svg>
    );
  }

  if (theme === 'maroon-gold') {
    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="14" y="14" width={width - 28} height={height - 28} fill="none" stroke="#6B1422" strokeWidth="10" />
        <rect x="25" y="25" width={width - 50} height={height - 50} fill="none" stroke="#D4A843" strokeWidth="2.5" />
        <rect x="33" y="33" width={width - 66} height={height - 66} fill="none" stroke="#6B1422" strokeWidth="1.2" />
        {/* Royal stepped corner frames */}
        {[
          [14, 14, 1, 1],
          [width - 14, 14, -1, 1],
          [14, height - 14, 1, -1],
          [width - 14, height - 14, -1, -1],
        ].map(([x, y, sx, sy], idx) => (
          <g key={idx} transform={`translate(${x}, ${y}) scale(${sx}, ${sy})`}>
            <path d="M0 0H76V18H18V76H0V0Z" fill="#6B1422" />
            <path d="M10 10H64V22H22V64H10V10Z" fill="#D4A843" />
            <rect x="26" y="26" width="12" height="12" transform="rotate(45 32 32)" fill="#6B1422" />
          </g>
        ))}
        <rect x={width / 2 - 90} y="16" width="180" height="7" fill="#D4A843" />
        <rect x={width / 2 - 90} y={height - 23} width="180" height="7" fill="#D4A843" />
      </svg>
    );
  }

  if (theme === 'batik-nusantara') {
    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="kawungTile" width="28" height="28" patternUnits="userSpaceOnUse">
            <rect width="28" height="28" fill="#4A2C18" />
            <circle cx="14" cy="0" r="9" fill="none" stroke="#C8963E" strokeWidth="1.2" strokeOpacity="0.55" />
            <circle cx="14" cy="28" r="9" fill="none" stroke="#C8963E" strokeWidth="1.2" strokeOpacity="0.55" />
            <circle cx="0" cy="14" r="9" fill="none" stroke="#C8963E" strokeWidth="1.2" strokeOpacity="0.55" />
            <circle cx="28" cy="14" r="9" fill="none" stroke="#C8963E" strokeWidth="1.2" strokeOpacity="0.55" />
            <circle cx="14" cy="14" r="2.2" fill="#E6C27A" />
          </pattern>
        </defs>
        {/* Outer Batik Kawung Border Band */}
        <rect x="10" y="10" width={width - 20} height={height - 20} fill="none" stroke="url(#kawungTile)" strokeWidth="18" />
        <rect x="22" y="22" width={width - 44} height={height - 44} fill="none" stroke="#C8963E" strokeWidth="2.5" />
        <rect x="30" y="30" width={width - 60} height={height - 60} fill="none" stroke="#4A2C18" strokeWidth="1.2" />
        {/* Gunungan / Keraton Corner Accents */}
        {[
          [30, 30, 1, 1],
          [width - 30, 30, -1, 1],
          [30, height - 30, 1, -1],
          [width - 30, height - 30, -1, -1],
        ].map(([x, y, sx, sy], idx) => (
          <g key={idx} transform={`translate(${x}, ${y}) scale(${sx}, ${sy})`}>
            <path d="M0 0L46 0L32 14L14 14L14 32L0 46Z" fill="#C8963E" />
            <circle cx="10" cy="10" r="4" fill="#4A2C18" />
          </g>
        ))}
      </svg>
    );
  }

  if (theme === 'obsidian-platinum') {
    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="22" y="22" width={width - 44} height={height - 44} fill="none" stroke="#111827" strokeWidth="2.5" />
        <rect x="32" y="32" width={width - 64} height={height - 64} fill="none" stroke="#94A3B8" strokeWidth="1" />
        {/* Architectural L-brackets */}
        <path d="M14 58V14H58" stroke="#111827" strokeWidth="5" fill="none" />
        <path d={`M${width - 58} 14H${width - 14}V58`} stroke="#111827" strokeWidth="5" fill="none" />
        <path d={`M14 ${height - 58}V${height - 14}H58`} stroke="#111827" strokeWidth="5" fill="none" />
        <path d={`M${width - 58} ${height - 14}H${width - 14}V${height - 58}`} stroke="#111827" strokeWidth="5" fill="none" />
        {/* Top & Bottom subtle platinum ticks */}
        <line x1={width / 2 - 120} y1="22" x2={width / 2 + 120} y2="22" stroke="#64748B" strokeWidth="5" />
        <line x1={width / 2 - 120} y1={height - 22} x2={width / 2 + 120} y2={height - 22} stroke="#64748B" strokeWidth="5" />
      </svg>
    );
  }

  if (theme === 'teal-amber') {
    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="18" y="18" width={width - 36} height={height - 36} fill="none" stroke="#0F4C5C" strokeWidth="4" />
        <rect x="28" y="28" width={width - 56} height={height - 56} fill="none" stroke="#D97706" strokeWidth="1.5" />
        {/* Diagonal ribbon corners */}
        <polygon points="0,0 130,0 0,130" fill="#0F4C5C" />
        <polygon points="0,95 95,0 115,0 0,115" fill="#D97706" />
        <polygon points={`${width},${height} ${width - 130},${height} ${width},${height - 130}`} fill="#0F4C5C" />
        <polygon points={`${width},${height - 95} ${width - 95},${height} ${width - 115},${height} ${width},${height - 115}`} fill="#D97706" />
        <path d={`M${width - 58} 36H${width - 36}V58`} stroke="#0F4C5C" strokeWidth="3" fill="none" />
        <path d={`M36 ${height - 58}V${height - 36}H58`} stroke="#0F4C5C" strokeWidth="3" fill="none" />
      </svg>
    );
  }

  // indigo-rose
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="absolute inset-0 w-full h-full pointer-events-none"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="18" y="18" width={width - 36} height={height - 36} rx="12" fill="none" stroke="#2E1A47" strokeWidth="4.5" />
      <rect x="28" y="28" width={width - 56} height={height - 56} rx="8" fill="none" stroke="#C97B63" strokeWidth="1.8" />
      {/* Curved Rose Gold Corner Arcs */}
      <path d="M18 76C48 76 76 48 76 18" stroke="#C97B63" strokeWidth="3" fill="none" />
      <path d={`M${width - 18} 76C${width - 48} 76 ${width - 76} 48 ${width - 76} 18`} stroke="#C97B63" strokeWidth="3" fill="none" />
      <path d={`M18 ${height - 76}C48 ${height - 76} 76 ${height - 48} 76 ${height - 18}`} stroke="#C97B63" strokeWidth="3" fill="none" />
      <path d={`M${width - 18} ${height - 76}C${width - 48} ${height - 76} ${width - 76} ${height - 48} ${width - 76} ${height - 18}`} stroke="#C97B63" strokeWidth="3" fill="none" />
      <circle cx="38" cy="38" r="5" fill="#2E1A47" />
      <circle cx={width - 38} cy="38" r="5" fill="#2E1A47" />
      <circle cx="38" cy={height - 38} r="5" fill="#2E1A47" />
      <circle cx={width - 38} cy={height - 38} r="5" fill="#2E1A47" />
    </svg>
  );
};
