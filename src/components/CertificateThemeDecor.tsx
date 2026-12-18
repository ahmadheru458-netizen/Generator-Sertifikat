import React from 'react';
import { ThemeId } from '../types';

/**
 * Crisp built-in SVG emblem for Logo Kiri when user hasn't uploaded a custom PNG/JPG.
 * Represents an official regional education shield crest (clean vector).
 */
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
    {/* Five-pointed star at top */}
    <path
      d="M50 22L52.8 29.2L60.5 29.6L54.5 34.4L56.5 41.8L50 37.6L43.5 41.8L45.5 34.4L39.5 29.6L47.2 29.2L50 22Z"
      fill={accent}
    />
    {/* Open book / knowledge wings */}
    <path
      d="M27 52C35 49 43 51 50 56C57 51 65 49 73 52V71C65 68 57 70 50 75C43 70 35 68 27 71V52Z"
      fill="#FFFFFF"
      fillOpacity="0.95"
    />
    <line x1="50" y1="56" x2="50" y2="75" stroke={primary} strokeWidth="2" />
    {/* Torch / Flame */}
    <path
      d="M50 43C52 46 53 48 51.5 51H48.5C47 48 48 46 50 43Z"
      fill={accent}
    />
  </svg>
);

export const CertificateSealSvg: React.FC<{ theme: ThemeId }> = ({ theme }) => {
  const palette =
    theme === 'navy-gold'
      ? { ring: '#C6973F', inner: '#0F2347', text: '#0F2347' }
      : theme === 'emerald-gold'
      ? { ring: '#C8A03F', inner: '#0C3B2E', text: '#0C3B2E' }
      : { ring: '#0284C7', inner: '#153B8B', text: '#153B8B' };

  return (
    <svg
      viewBox="0 0 120 120"
      className="w-[86px] h-[86px]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Ribbon tails */}
      <path d="M40 82L32 114L47 104L56 114L54 84Z" fill={palette.inner} fillOpacity="0.88" />
      <path d="M80 82L88 114L73 104L64 114L66 84Z" fill={palette.ring} fillOpacity="0.9" />
      {/* Scalloped outer seal */}
      <circle cx="60" cy="54" r="36" fill={palette.ring} />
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
      <circle cx="60" cy="54" r="24" fill={palette.inner} />
      {/* Star center */}
      <path
        d="M60 39L63.5 47.5L72.6 48.2L65.7 54.1L67.8 63L60 58.2L52.2 63L54.3 54.1L47.4 48.2L56.5 47.5L60 39Z"
        fill={palette.ring}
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

        {/* Outer deep navy frame */}
        <rect
          x="18"
          y="18"
          width={width - 36}
          height={height - 36}
          fill="none"
          stroke="#0F2347"
          strokeWidth="6"
        />
        {/* Metallic gold accent frame */}
        <rect
          x="27"
          y="27"
          width={width - 54}
          height={height - 54}
          fill="none"
          stroke="url(#navyGoldGrad)"
          strokeWidth="2.5"
        />
        {/* Fine inner navy hairline */}
        <rect
          x="35"
          y="35"
          width={width - 70}
          height={height - 70}
          fill="none"
          stroke="#0F2347"
          strokeWidth="0.9"
          strokeOpacity="0.45"
        />

        {/* Corner Navy + Gold Architectural Brackets */}
        {/* Top-Left */}
        <path d="M18 18H116L94 40H40V94L18 116V18Z" fill="#0F2347" />
        <path d="M27 27H98L87 38H38V87L27 98V27Z" fill="url(#navyGoldGrad)" />
        {/* Top-Right */}
        <path
          d={`M${width - 18} 18H${width - 116}L${width - 94} 40H${width - 40}V94L${width - 18} 116V18Z`}
          fill="#0F2347"
        />
        <path
          d={`M${width - 27} 27H${width - 98}L${width - 87} 38H${width - 38}V87L${width - 27} 98V27Z`}
          fill="url(#navyGoldGrad)"
        />
        {/* Bottom-Left */}
        <path
          d={`M18 ${height - 18}H116L94 ${height - 40}H40V${height - 94}L18 ${height - 116}V${height - 18}Z`}
          fill="#0F2347"
        />
        <path
          d={`M27 ${height - 27}H98L87 ${height - 38}H38V${height - 87}L27 ${height - 98}V${height - 27}Z`}
          fill="url(#navyGoldGrad)"
        />
        {/* Bottom-Right */}
        <path
          d={`M${width - 18} ${height - 18}H${width - 116}L${width - 94} ${height - 40}H${width - 40}V${height - 94}L${width - 18} ${height - 116}V${height - 18}Z`}
          fill="#0F2347"
        />
        <path
          d={`M${width - 27} ${height - 27}H${width - 98}L${width - 87} ${height - 38}H${width - 38}V${height - 87}L${width - 27} ${height - 98}V${height - 27}Z`}
          fill="url(#navyGoldGrad)"
        />

        {/* Subtle geometric center top & bottom diamonds */}
        <polygon
          points={`${width / 2},21 ${width / 2 + 12},27 ${width / 2},33 ${width / 2 - 12},27`}
          fill="#0F2347"
          stroke="#C6973F"
          strokeWidth="1.2"
        />
        <polygon
          points={`${width / 2},${height - 21} ${width / 2 + 12},${height - 27} ${width / 2},${height - 33} ${width / 2 - 12},${height - 27}`}
          fill="#0F2347"
          stroke="#C6973F"
          strokeWidth="1.2"
        />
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

        {/* Outer Emerald band */}
        <rect
          x="16"
          y="16"
          width={width - 32}
          height={height - 32}
          fill="none"
          stroke="#0C3B2E"
          strokeWidth="10"
        />
        {/* Inner Gold double trim */}
        <rect
          x="26"
          y="26"
          width={width - 52}
          height={height - 52}
          fill="none"
          stroke="url(#emeraldGoldGrad)"
          strokeWidth="2.4"
        />
        <rect
          x="33"
          y="33"
          width={width - 66}
          height={height - 66}
          fill="none"
          stroke="#0C3B2E"
          strokeWidth="1.2"
          strokeDasharray="6 3"
          strokeOpacity="0.55"
        />

        {/* Classic Ornamented Corner Rosettes */}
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

        {/* Side vertical accent bars */}
        <rect x="20" y={height / 2 - 70} width="4" height="140" fill="#E6C36B" />
        <rect x={width - 24} y={height / 2 - 70} width="4" height="140" fill="#E6C36B" />
      </svg>
    );
  }

  // royal-cyan: Futuristic Vocational Blue & Cyan
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="absolute inset-0 w-full h-full pointer-events-none"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="royalCyanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#153B8B" />
          <stop offset="60%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
      </defs>

      {/* Clean outer structural border */}
      <rect
        x="20"
        y="20"
        width={width - 40}
        height={height - 40}
        fill="none"
        stroke="#153B8B"
        strokeWidth="3"
      />
      <rect
        x="29"
        y="29"
        width={width - 58}
        height={height - 58}
        fill="none"
        stroke="#0284C7"
        strokeWidth="1"
        strokeOpacity="0.55"
      />

      {/* Top-Left Geometric Vocational Facet */}
      <polygon points="0,0 210,0 135,44 0,44" fill="#153B8B" />
      <polygon points="0,44 135,44 108,58 0,58" fill="#06B6D4" />

      {/* Top-Right Tech Accent Lines */}
      <polygon
        points={`${width},0 ${width - 140},0 ${width - 90},26 ${width},26`}
        fill="#0284C7"
      />

      {/* Bottom-Right Geometric Vocational Facet */}
      <polygon
        points={`${width},${height} ${width - 240},${height} ${width - 165},${height - 44} ${width},${height - 44}`}
        fill="#153B8B"
      />
      <polygon
        points={`${width},${height - 44} ${width - 165},${height - 44} ${width - 135},${height - 58} ${width},${height - 58}`}
        fill="#06B6D4"
      />

      {/* Bottom-Left Tech Bar */}
      <polygon
        points={`0,${height} 135,${height} 95,${height - 24} 0,${height - 24}`}
        fill="#0284C7"
      />

      {/* Subtle corner brackets */}
      <path d={`M${width - 56} 44H${width - 36}V64`} stroke="#06B6D4" strokeWidth="2.5" fill="none" />
      <path d={`M36 ${height - 64}V${height - 36}H56`} stroke="#06B6D4" strokeWidth="2.5" fill="none" />
    </svg>
  );
};
