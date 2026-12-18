import {
  InstitutionConfig,
  PrintConfig,
  StudentRecord,
  VisualAssetsConfig,
} from '../types';

async function urlToDataUrl(url: string): Promise<string> {
  if (!url || url.startsWith('data:')) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return '';
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ''));
      reader.onerror = () => resolve('');
      reader.readAsDataURL(blob);
    });
  } catch {
    return '';
  }
}

export async function exportStandaloneHtmlFile(params: {
  institution: InstitutionConfig;
  students: StudentRecord[];
  visuals: VisualAssetsConfig;
  printConfig: PrintConfig;
}): Promise<void> {
  const embeddedRightLogo = await urlToDataUrl(params.visuals.rightLogoDataUrl);
  const embeddedLeftLogo = params.visuals.leftLogoDataUrl
    ? await urlToDataUrl(params.visuals.leftLogoDataUrl)
    : null;
  const embeddedSignature = params.visuals.signatureDataUrl
    ? await urlToDataUrl(params.visuals.signatureDataUrl)
    : null;

  const initialState = {
    institution: params.institution,
    students: params.students,
    visuals: {
      ...params.visuals,
      rightLogoDataUrl: embeddedRightLogo,
      leftLogoDataUrl: embeddedLeftLogo,
      signatureDataUrl: embeddedSignature,
    },
    printConfig: params.printConfig,
  };

  const safeJson = JSON.stringify(initialState).replace(/<\/script/gi, '<\\/script');

  const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Generator Piagam Penghargaan Otomatis - SMK Negeri 1 Sidayu</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=JetBrains+Mono:wght@400;500;600&family=Montserrat:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
<style>
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; font-family: 'Plus Jakarta Sans', system-ui, sans-serif; background: #f1f5f9; color: #0f172a; }
  .font-serif { font-family: 'Playfair Display', Georgia, serif; }
  .font-script { font-family: 'Great Vibes', cursive; }
  .font-cert { font-family: 'Montserrat', 'Plus Jakarta Sans', sans-serif; }
  .font-mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
  .topbar { height: 56px; background: #fff; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; padding: 0 20px; gap: 16px; }
  .topbar-title { font-size: 14px; font-weight: 700; white-space: nowrap; }
  .topbar-actions { display: flex; align-items: center; gap: 10px; }
  .btn { border: 1px solid #cbd5e1; background: #fff; color: #0f172a; padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
  .btn:hover { background: #f8fafc; }
  .btn-primary { background: #0f172a; color: #fff; border-color: #0f172a; }
  .btn-primary:hover { background: #1e293b; }
  .btn-sm { padding: 5px 10px; font-size: 11px; }
  .workspace { display: flex; min-height: calc(100vh - 56px); }
  .sidebar { width: 430px; max-width: 100%; background: #fff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; height: calc(100vh - 56px); }
  .tabs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; padding: 8px; background: #f1f5f9; border-bottom: 1px solid #e2e8f0; }
  .tab-btn { border: 0; background: transparent; padding: 8px 6px; border-radius: 6px; font-size: 12px; font-weight: 600; color: #475569; cursor: pointer; white-space: nowrap; }
  .tab-btn.active { background: #fff; color: #0f172a; box-shadow: 0 1px 2px rgba(0,0,0,0.06); }
  .panel-body { flex: 1; overflow-y: auto; padding: 16px; }
  .field { margin-bottom: 12px; }
  .field label { display: block; font-size: 11.5px; font-weight: 600; color: #334155; margin-bottom: 4px; }
  .field input, .field textarea, .field select { width: 100%; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 13px; font-family: inherit; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; background: #f8fafc; margin-bottom: 12px; }
  .student-list { border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; background: #fff; }
  .student-row { padding: 9px 12px; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; gap: 8px; cursor: pointer; font-size: 12px; }
  .student-row:last-child { border-bottom: 0; }
  .student-row.active { background: #0f172a; color: #fff; }
  .preview-pane { flex: 1; background: #e8edf3; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px; overflow: hidden; }
  .preview-nav { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; font-size: 12px; font-weight: 600; color: #334155; }
  .preview-stage { position: relative; box-shadow: 0 20px 45px rgba(15,23,42,0.18); background: #fff; overflow: hidden; }
  .cert-sheet { position: relative; overflow: hidden; user-select: none; }
  .cert-inner { position: relative; z-index: 2; width: 100%; height: 100%; padding: 48px 76px; display: flex; flex-direction: column; justify-content: space-between; }
  .kop-row { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding-bottom: 12px; }
  .logo-box { width: 88px; height: 88px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .logo-box img { width: 100%; height: 100%; object-fit: contain; }
  .print-root { position: fixed; left: -99999px; top: 0; visibility: hidden; pointer-events: none; }
  @media (max-width: 1024px) {
    .workspace { flex-direction: column; }
    .sidebar { width: 100%; height: auto; border-right: 0; border-bottom: 1px solid #e2e8f0; }
  }
  @media print {
    *, *::before, *::after, svg, svg * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }
    html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; color-scheme: light !important; }
    .no-print { display: none !important; }
    .print-root { position: static !important; left: auto !important; visibility: visible !important; opacity: 1 !important; display: block !important; }
    .print-page { position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; page-break-inside: avoid; break-inside: avoid; page-break-after: always; break-after: page; }
    .print-page:last-child { page-break-after: auto; break-after: auto; }
  }
</style>
<style id="dynamic-page-css"></style>
</head>
<body>
<header class="topbar no-print">
  <div class="topbar-title">SMK Negeri 1 Sidayu · Generator Piagam Penghargaan</div>
  <div class="topbar-actions">
    <span id="paperBadge" class="font-mono" style="font-size:12px;color:#475569;">A4 · 297×210 mm</span>
    <button class="btn btn-primary" onclick="triggerPrint()">Cetak / Simpan PDF</button>
  </div>
</header>
<div class="workspace no-print">
  <aside class="sidebar">
    <div class="tabs">
      <button class="tab-btn active" data-tab="instansi" onclick="switchTab('instansi')">Instansi</button>
      <button class="tab-btn" data-tab="siswa" onclick="switchTab('siswa')">Data Siswa</button>
      <button class="tab-btn" data-tab="desain" onclick="switchTab('desain')">Desain</button>
      <button class="tab-btn" data-tab="cetak" onclick="switchTab('cetak')">Cetak A4/F4</button>
    </div>
    <div id="panelBody" class="panel-body"></div>
  </aside>
  <main class="preview-pane">
    <div class="preview-nav">
      <button class="btn btn-sm" onclick="prevStudent()">← Sebelumnya</button>
      <span id="studentCounter" class="font-mono">Siswa 1 / 4</span>
      <button class="btn btn-sm" onclick="nextStudent()">Berikutnya →</button>
    </div>
    <div id="previewStage" class="preview-stage"></div>
  </main>
</div>
<div id="printRoot" class="print-root"></div>

<script>
const STATE = ${safeJson};
const DEFAULT_DOC_TITLE = 'Generator Piagam Penghargaan Otomatis - SMK Negeri 1 Sidayu';
let activeTab = 'instansi';
let activeIndex = 0;

const PAPERS = {
  A4: { widthMm: 297, heightMm: 210, widthPx: 1122.52, heightPx: 793.7 },
  F4: { widthMm: 330, heightMm: 215, widthPx: 1247.24, heightPx: 812.6 }
};

const THEMES = {
  'navy-gold': { name: 'Modern Navy & Gold', primary: '#0F2347', accent: '#C6973F', bg: '#FFFDF8', text: '#132238' },
  'emerald-gold': { name: 'Klasik Emerald & Gold', primary: '#0C3B2E', accent: '#C8A03F', bg: '#FCFBF7', text: '#102D24' },
  'royal-cyan': { name: 'Royal Blue & Cyan', primary: '#153B8B', accent: '#0284C7', bg: '#FFFFFF', text: '#0F172A' },
  'maroon-gold': { name: 'Marun & Emas Agung', primary: '#6B1422', accent: '#D4A843', bg: '#FFFDF7', text: '#2B1015' },
  'batik-nusantara': { name: 'Batik Sogan Nusantara', primary: '#4A2C18', accent: '#C8963E', bg: '#FDF9F0', text: '#2D1A0E' },
  'obsidian-platinum': { name: 'Obsidian & Platinum', primary: '#111827', accent: '#64748B', bg: '#FFFFFF', text: '#111827' },
  'teal-amber': { name: 'Toska & Amber Vokasi', primary: '#0F4C5C', accent: '#D97706', bg: '#F9FCFC', text: '#0D333E' },
  'indigo-rose': { name: 'Indigo & Rose Gold', primary: '#2E1A47', accent: '#C97B63', bg: '#FFFCFA', text: '#231438' },
  'crimson-silver': { name: 'Merah Garuda & Perak', primary: '#8B1520', accent: '#94A3B8', bg: '#FFFDFD', text: '#2B1114' },
  'forest-bronze': { name: 'Hijau Rimba & Perunggu', primary: '#1B4332', accent: '#B07D3B', bg: '#FBFBF6', text: '#132A20' },
  'sapphire-gold': { name: 'Safir & Emas Guilloche', primary: '#102A5C', accent: '#D4A843', bg: '#FCFDFF', text: '#0F2242' },
  'slate-copper': { name: 'Arang & Tembaga Modern', primary: '#1E293B', accent: '#C26D3D', bg: '#FCFCFD', text: '#0F172A' }
};

let svgUidSeq = 0;
function esc(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function decorSvg(themeId, w, h) {
  const uid = 's' + (++svgUidSeq);
  if (themeId === 'emerald-gold') {
    const gid = 'eg-' + uid;
    return \`<svg viewBox="0 0 \${w} \${h}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" preserveAspectRatio="none">
      <defs><linearGradient id="\${gid}" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#B88B2E"/><stop offset="50%" stop-color="#E6C36B"/><stop offset="100%" stop-color="#B88B2E"/></linearGradient></defs>
      <rect x="16" y="16" width="\${w-32}" height="\${h-32}" fill="none" stroke="#0C3B2E" stroke-width="10"/>
      <rect x="26" y="26" width="\${w-52}" height="\${h-52}" fill="none" stroke="url(#\${gid})" stroke-width="2.4"/>
      <rect x="33" y="33" width="\${w-66}" height="\${h-66}" fill="none" stroke="#0C3B2E" stroke-width="1.2" stroke-dasharray="6 3" stroke-opacity="0.55"/>
      <circle cx="36" cy="36" r="18" fill="#0C3B2E" stroke="#E6C36B" stroke-width="2"/><circle cx="36" cy="36" r="10" fill="#E6C36B"/>
      <circle cx="\${w-36}" cy="36" r="18" fill="#0C3B2E" stroke="#E6C36B" stroke-width="2"/><circle cx="\${w-36}" cy="36" r="10" fill="#E6C36B"/>
      <circle cx="36" cy="\${h-36}" r="18" fill="#0C3B2E" stroke="#E6C36B" stroke-width="2"/><circle cx="36" cy="\${h-36}" r="10" fill="#E6C36B"/>
      <circle cx="\${w-36}" cy="\${h-36}" r="18" fill="#0C3B2E" stroke="#E6C36B" stroke-width="2"/><circle cx="\${w-36}" cy="\${h-36}" r="10" fill="#E6C36B"/>
    </svg>\`;
  }
  if (themeId === 'royal-cyan') {
    return \`<svg viewBox="0 0 \${w} \${h}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" preserveAspectRatio="none">
      <rect x="20" y="20" width="\${w-40}" height="\${h-40}" fill="none" stroke="#153B8B" stroke-width="3"/>
      <rect x="29" y="29" width="\${w-58}" height="\${h-58}" fill="none" stroke="#0284C7" stroke-width="1" stroke-opacity="0.55"/>
      <polygon points="0,0 210,0 135,44 0,44" fill="#153B8B"/>
      <polygon points="0,44 135,44 108,58 0,58" fill="#06B6D4"/>
      <polygon points="\${w},0 \${w-140},0 \${w-90},26 \${w},26" fill="#0284C7"/>
      <polygon points="\${w},\${h} \${w-240},\${h} \${w-165},\${h-44} \${w},\${h-44}" fill="#153B8B"/>
      <polygon points="\${w},\${h-44} \${w-165},\${h-44} \${w-135},\${h-58} \${w},\${h-58}" fill="#06B6D4"/>
      <polygon points="0,\${h} 135,\${h} 95,\${h-24} 0,\${h-24}" fill="#0284C7"/>
    </svg>\`;
  }
  if (themeId === 'maroon-gold') {
    return \`<svg viewBox="0 0 \${w} \${h}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" preserveAspectRatio="none">
      <rect x="14" y="14" width="\${w-28}" height="\${h-28}" fill="none" stroke="#6B1422" stroke-width="10"/>
      <rect x="25" y="25" width="\${w-50}" height="\${h-50}" fill="none" stroke="#D4A843" stroke-width="2.5"/>
      <rect x="33" y="33" width="\${w-66}" height="\${h-66}" fill="none" stroke="#6B1422" stroke-width="1.2"/>
      <rect x="\${w/2-90}" y="16" width="180" height="7" fill="#D4A843"/>
      <rect x="\${w/2-90}" y="\${h-23}" width="180" height="7" fill="#D4A843"/>
    </svg>\`;
  }
  if (themeId === 'batik-nusantara') {
    const pid = 'kw-' + uid;
    return \`<svg viewBox="0 0 \${w} \${h}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" preserveAspectRatio="none">
      <defs><pattern id="\${pid}" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#4A2C18"/><circle cx="14" cy="0" r="9" fill="none" stroke="#C8963E" stroke-width="1.2" stroke-opacity="0.55"/><circle cx="14" cy="28" r="9" fill="none" stroke="#C8963E" stroke-width="1.2" stroke-opacity="0.55"/><circle cx="0" cy="14" r="9" fill="none" stroke="#C8963E" stroke-width="1.2" stroke-opacity="0.55"/><circle cx="28" cy="14" r="9" fill="none" stroke="#C8963E" stroke-width="1.2" stroke-opacity="0.55"/><circle cx="14" cy="14" r="2.2" fill="#E6C27A"/></pattern></defs>
      <rect x="10" y="10" width="\${w-20}" height="\${h-20}" fill="none" stroke="url(#\${pid})" stroke-width="18"/>
      <rect x="22" y="22" width="\${w-44}" height="\${h-44}" fill="none" stroke="#C8963E" stroke-width="2.5"/>
    </svg>\`;
  }
  if (themeId === 'obsidian-platinum') {
    return \`<svg viewBox="0 0 \${w} \${h}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" preserveAspectRatio="none">
      <rect x="22" y="22" width="\${w-44}" height="\${h-44}" fill="none" stroke="#111827" stroke-width="2.5"/>
      <rect x="32" y="32" width="\${w-64}" height="\${h-64}" fill="none" stroke="#94A3B8" stroke-width="1"/>
      <path d="M14 58V14H58" stroke="#111827" stroke-width="5" fill="none"/>
      <path d="M\${w-58} 14H\${w-14}V58" stroke="#111827" stroke-width="5" fill="none"/>
      <path d="M14 \${h-58}V\${h-14}H58" stroke="#111827" stroke-width="5" fill="none"/>
      <path d="M\${w-58} \${h-14}H\${w-14}V\${h-58}" stroke="#111827" stroke-width="5" fill="none"/>
    </svg>\`;
  }
  if (themeId === 'teal-amber') {
    return \`<svg viewBox="0 0 \${w} \${h}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" preserveAspectRatio="none">
      <rect x="18" y="18" width="\${w-36}" height="\${h-36}" fill="none" stroke="#0F4C5C" stroke-width="4"/>
      <rect x="28" y="28" width="\${w-56}" height="\${h-56}" fill="none" stroke="#D97706" stroke-width="1.5"/>
      <polygon points="0,0 130,0 0,130" fill="#0F4C5C"/>
      <polygon points="0,95 95,0 115,0 0,115" fill="#D97706"/>
      <polygon points="\${w},\${h} \${w-130},\${h} \${w},\${h-130}" fill="#0F4C5C"/>
      <polygon points="\${w},\${h-95} \${w-95},\${h} \${w-115},\${h} \${w},\${h-115}" fill="#D97706"/>
    </svg>\`;
  }
  if (themeId === 'indigo-rose') {
    return \`<svg viewBox="0 0 \${w} \${h}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" preserveAspectRatio="none">
      <rect x="18" y="18" width="\${w-36}" height="\${h-36}" rx="12" fill="none" stroke="#2E1A47" stroke-width="4.5"/>
      <rect x="28" y="28" width="\${w-56}" height="\${h-56}" rx="8" fill="none" stroke="#C97B63" stroke-width="1.8"/>
      <path d="M18 76C48 76 76 48 76 18" stroke="#C97B63" stroke-width="3" fill="none"/>
      <path d="M\${w-18} 76C\${w-48} 76 \${w-76} 48 \${w-76} 18" stroke="#C97B63" stroke-width="3" fill="none"/>
      <path d="M18 \${h-76}C48 \${h-76} 76 \${h-48} 76 \${h-18}" stroke="#C97B63" stroke-width="3" fill="none"/>
      <path d="M\${w-18} \${h-76}C\${w-48} \${h-76} \${w-76} \${h-48} \${w-76} \${h-18}" stroke="#C97B63" stroke-width="3" fill="none"/>
    </svg>\`;
  }
  if (themeId === 'crimson-silver') {
    return \`<svg viewBox="0 0 \${w} \${h}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" preserveAspectRatio="none">
      <rect x="12" y="12" width="\${w-24}" height="\${h-24}" fill="none" stroke="#8B1520" stroke-width="12"/>
      <rect x="23" y="23" width="\${w-46}" height="\${h-46}" fill="none" stroke="#CBD5E1" stroke-width="2.8"/>
      <rect x="32" y="32" width="\${w-64}" height="\${h-64}" fill="none" stroke="#8B1520" stroke-width="1.2" stroke-opacity="0.65"/>
      <polygon points="12,12 98,12 80,30 30,30 30,80 12,98" fill="#8B1520"/>
      <polygon points="\${w-12},12 \${w-98},12 \${w-80},30 \${w-30},30 \${w-30},80 \${w-12},98" fill="#8B1520"/>
      <polygon points="12,\${h-12} 98,\${h-12} 80,\${h-30} 30,\${h-30} 30,\${h-80} 12,\${h-98}" fill="#8B1520"/>
      <polygon points="\${w-12},\${h-12} \${w-98},\${h-12} \${w-80},\${h-30} \${w-30},\${h-30} \${w-30},\${h-80} \${w-12},\${h-98}" fill="#8B1520"/>
      <polygon points="\${w/2},14 \${w/2+26},24 \${w/2},34 \${w/2-26},24" fill="#8B1520" stroke="#E2E8F0" stroke-width="1.6"/>
      <polygon points="\${w/2},\${h-14} \${w/2+26},\${h-24} \${w/2},\${h-34} \${w/2-26},\${h-24}" fill="#8B1520" stroke="#E2E8F0" stroke-width="1.6"/>
    </svg>\`;
  }
  if (themeId === 'forest-bronze') {
    return \`<svg viewBox="0 0 \${w} \${h}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" preserveAspectRatio="none">
      <rect x="16" y="16" width="\${w-32}" height="\${h-32}" fill="none" stroke="#1B4332" stroke-width="8"/>
      <rect x="25" y="25" width="\${w-50}" height="\${h-50}" fill="none" stroke="#D6A962" stroke-width="2.6"/>
      <rect x="34" y="34" width="\${w-68}" height="\${h-68}" fill="none" stroke="#1B4332" stroke-width="1.2" stroke-dasharray="8 4" stroke-opacity="0.6"/>
      <rect x="16" y="16" width="46" height="46" fill="#1B4332" stroke="#D6A962" stroke-width="2.2"/>
      <rect x="\${w-62}" y="16" width="46" height="46" fill="#1B4332" stroke="#D6A962" stroke-width="2.2"/>
      <rect x="16" y="\${h-62}" width="46" height="46" fill="#1B4332" stroke="#D6A962" stroke-width="2.2"/>
      <rect x="\${w-62}" y="\${h-62}" width="46" height="46" fill="#1B4332" stroke="#D6A962" stroke-width="2.2"/>
    </svg>\`;
  }
  if (themeId === 'sapphire-gold') {
    const pid = 'sg-' + uid;
    return \`<svg viewBox="0 0 \${w} \${h}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" preserveAspectRatio="none">
      <defs><pattern id="\${pid}" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#102A5C"/><path d="M0 12 Q6 2 12 12 T24 12" fill="none" stroke="#D4A843" stroke-width="1.3" stroke-opacity="0.65"/><path d="M0 12 Q6 22 12 12 T24 12" fill="none" stroke="#F0D080" stroke-width="0.9" stroke-opacity="0.55"/></pattern></defs>
      <rect x="11" y="11" width="\${w-22}" height="\${h-22}" fill="none" stroke="url(#\${pid})" stroke-width="20"/>
      <rect x="23" y="23" width="\${w-46}" height="\${h-46}" fill="none" stroke="#D4A843" stroke-width="2.8"/>
      <rect x="31" y="31" width="\${w-62}" height="\${h-62}" fill="none" stroke="#102A5C" stroke-width="1.4"/>
    </svg>\`;
  }
  if (themeId === 'slate-copper') {
    return \`<svg viewBox="0 0 \${w} \${h}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" preserveAspectRatio="none">
      <rect x="18" y="18" width="\${w-36}" height="\${h-36}" fill="none" stroke="#1E293B" stroke-width="4"/>
      <rect x="28" y="28" width="\${w-56}" height="\${h-56}" fill="none" stroke="#C26D3D" stroke-width="2"/>
      <polygon points="0,0 165,0 120,26 26,26 26,120 0,165" fill="#1E293B"/>
      <polygon points="0,120 26,120 26,144 0,188" fill="#C26D3D"/>
      <polygon points="\${w},\${h} \${w-165},\${h} \${w-120},\${h-26} \${w-26},\${h-26} \${w-26},\${h-120} \${w},\${h-165}" fill="#1E293B"/>
      <polygon points="\${w},\${h-120} \${w-26},\${h-120} \${w-26},\${h-144} \${w},\${h-188}" fill="#C26D3D"/>
      <rect x="\${w/2-70}" y="15" width="140" height="6" fill="#C26D3D"/>
      <rect x="\${w/2-70}" y="\${h-21}" width="140" height="6" fill="#C26D3D"/>
    </svg>\`;
  }
  const ngid = 'ng-' + uid;
  return \`<svg viewBox="0 0 \${w} \${h}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" preserveAspectRatio="none">
    <defs><linearGradient id="\${ngid}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#D6A954"/><stop offset="50%" stop-color="#B8862D"/><stop offset="100%" stop-color="#E4BE74"/></linearGradient></defs>
    <rect x="18" y="18" width="\${w-36}" height="\${h-36}" fill="none" stroke="#0F2347" stroke-width="6"/>
    <rect x="27" y="27" width="\${w-54}" height="\${h-54}" fill="none" stroke="url(#\${ngid})" stroke-width="2.5"/>
    <path d="M18 18H116L94 40H40V94L18 116V18Z" fill="#0F2347"/>
    <path d="M27 27H98L87 38H38V87L27 98V27Z" fill="url(#\${ngid})"/>
    <path d="M\${w-18} 18H\${w-116}L\${w-94} 40H\${w-40}V94L\${w-18} 116V18Z" fill="#0F2347"/>
    <path d="M\${w-27} 27H\${w-98}L\${w-87} 38H\${w-38}V87L\${w-27} 98V27Z" fill="url(#\${ngid})"/>
    <path d="M18 \${h-18}H116L94 \${h-40}H40V\${h-94}L18 \${h-116}V\${h-18}Z" fill="#0F2347"/>
    <path d="M27 \${h-27}H98L87 \${h-38}H38V\${h-87}L27 \${h-98}V\${h-27}Z" fill="url(#\${ngid})"/>
    <path d="M\${w-18} \${h-18}H\${w-116}L\${w-94} \${h-40}H\${w-40}V\${h-94}L\${w-18} \${h-116}V\${h-18}Z" fill="#0F2347"/>
    <path d="M\${w-27} \${h-27}H\${w-98}L\${w-87} \${h-38}H\${w-38}V\${h-87}L\${w-27} \${h-98}V\${h-27}Z" fill="url(#\${ngid})"/>
  </svg>\`;
}

function defaultLeftSvg(primary, accent) {
  return \`<svg viewBox="8 2 84 104" style="width:100%;height:100%" fill="none">
    <path d="M50 4L90 18V54C90 77 73 95 50 104C27 95 10 77 10 54V18L50 4Z" fill="\${primary}" stroke="\${accent}" stroke-width="3.5"/>
    <path d="M50 22L52.8 29.2L60.5 29.6L54.5 34.4L56.5 41.8L50 37.6L43.5 41.8L45.5 34.4L39.5 29.6L47.2 29.2L50 22Z" fill="\${accent}"/>
    <path d="M27 52C35 49 43 51 50 56C57 51 65 49 73 52V71C65 68 57 70 50 75C43 70 35 68 27 71V52Z" fill="#fff"/>
  </svg>\`;
}

function buildCertHtml(stu, idx) {
  const paper = PAPERS[STATE.printConfig.paperSize] || PAPERS.A4;
  const t = THEMES[STATE.visuals.theme] || THEMES['navy-gold'];
  const inst = STATE.institution;
  const nomor = (inst.nomorSurat || '').replace(/\\{NO\\}/gi, String(idx + 1).padStart(3, '0'));
  const leftHtml = STATE.visuals.showLeftLogo
    ? (STATE.visuals.leftLogoDataUrl ? \`<img src="\${STATE.visuals.leftLogoDataUrl}" alt="Logo Kiri"/>\` : defaultLeftSvg(t.primary, t.accent))
    : '';
  const rightHtml = STATE.visuals.showRightLogo && STATE.visuals.rightLogoDataUrl
    ? \`<img src="\${STATE.visuals.rightLogoDataUrl}" alt="Logo Kanan"/>\`
    : '';
  const sigHtml = STATE.visuals.signatureDataUrl
    ? \`<img src="\${STATE.visuals.signatureDataUrl}" style="max-height:68px;object-fit:contain;transform:scale(\${(STATE.visuals.signatureScale||100)/100});transform-origin:left center"/>\`
    : '';
  const nameClass = STATE.visuals.nameFont === 'script' ? 'font-script' : (STATE.visuals.nameFont === 'sans' ? 'font-cert' : 'font-serif');
  const nameMax = STATE.visuals.nameFont === 'script' ? 48 : (STATE.visuals.nameFont === 'sans' ? 30 : 36);
  const nameWeight = STATE.visuals.nameFont === 'script' ? 400 : (STATE.visuals.nameFont === 'sans' ? 800 : 700);
  const nameExtra = STATE.visuals.nameFont === 'sans' ? 'text-transform:uppercase;' : '';

  const centerWatermarkHtml = STATE.visuals.showCenterLogoWatermark !== false && STATE.visuals.rightLogoDataUrl
    ? \`<div style="position:absolute;inset:0;pointer-events:none;display:flex;align-items:center;justify-content:center;padding-top:64px;z-index:1"><img src="\${STATE.visuals.rightLogoDataUrl}" alt="" style="width:380px;height:380px;object-fit:contain;opacity:\${((STATE.visuals.centerLogoOpacity ?? 10)/100)}"/></div>\`
    : '';

  return \`<div class="cert-sheet" style="width:\${paper.widthPx}px;height:\${paper.heightPx}px;background:\${t.bg};color:\${t.text};-webkit-print-color-adjust:exact;print-color-adjust:exact">
    \${centerWatermarkHtml}
    \${decorSvg(STATE.visuals.theme, paper.widthPx, paper.heightPx)}
    <div class="cert-inner">
      <div>
        <div class="kop-row" style="border-bottom:2px solid \${t.primary}">
          <div class="logo-box"><div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;transform:scale(\${(STATE.visuals.leftLogoScale||112)/100})">\${leftHtml}</div></div>
          <div style="flex:1;text-align:center">
            <div class="font-cert" style="font-size:13px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase">\${esc(inst.kopBaris1)}</div>
            <div class="font-cert" style="font-size:13px;font-weight:600;letter-spacing:0.22em;text-transform:uppercase;margin-top:2px">\${esc(inst.kopBaris2)}</div>
            <div class="font-cert" style="font-size:22px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;margin-top:2px;color:\${t.primary}">\${esc(inst.namaSekolah)}</div>
            \${inst.kopBaris4 ? \`<div class="font-cert" style="font-size:10.5px;font-weight:500;letter-spacing:0.02em;margin-top:4px">\${esc(inst.kopBaris4)}</div>\` : ''}
            \${inst.kopBaris5 ? \`<div class="font-cert" style="font-size:10px;font-weight:400;letter-spacing:0.01em;margin-top:2px;color:#475569">\${esc(inst.kopBaris5)}</div>\` : ''}
          </div>
          <div class="logo-box"><div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;transform:scale(\${(STATE.visuals.rightLogoScale||100)/100})">\${rightHtml}</div></div>
        </div>
        <div style="height:2px;background:\${t.accent};margin-top:3px"></div>
      </div>

      <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:8px 16px">
        <div class="font-serif" style="font-size:32px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:\${t.primary}">\${esc(inst.judulPiagam)}</div>
        <div class="font-cert" style="font-size:13px;font-weight:500;margin-top:8px;color:#334155">Nomor : \${esc(nomor)}</div>
        <div class="font-cert" style="font-size:13.5px;color:#475569;margin-top:16px;margin-bottom:4px">Diberikan dengan bangga kepada :</div>
        <div data-shrink-box style="width:100%;max-width:800px;display:flex;justify-content:center;overflow:hidden">
          <span data-shrink-text data-max="\${nameMax}" data-min="16" class="\${nameClass}" style="white-space:nowrap;font-weight:\${nameWeight};\${nameExtra}color:\${t.primary};font-size:\${nameMax}px">\${esc(stu.namaSiswa)}</span>
        </div>
        <div style="width:420px;height:1.5px;background:\${t.accent};margin:6px 0 10px"></div>
        \${stu.nisn && String(stu.nisn).trim() ? \`<div class="font-cert" style="font-size:13.5px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#334155;margin-bottom:4px">NISN : <span style="color:\${t.primary}">\${esc(String(stu.nisn).trim())}</span></div>\` : ''}
        <div class="font-cert" style="font-size:14px;font-weight:600;text-transform:uppercase;color:#334155">Kelas : <span style="color:\${t.primary}">\${esc(stu.kelas)}</span></div>
        <div data-shrink-box style="width:100%;max-width:720px;display:flex;justify-content:center;overflow:hidden;margin-top:4px">
          <span data-shrink-text data-max="15" data-min="10" class="font-cert" style="white-space:nowrap;font-weight:600;text-transform:uppercase;color:#334155;font-size:15px">Konsentrasi Keahlian : \${esc(stu.konsentrasiKeahlian)}</span>
        </div>
        <div style="margin:12px 0 10px;padding:8px 36px;background:\${t.primary};border:1.5px solid \${t.accent};color:#fff;font-weight:700;font-size:15px;letter-spacing:0.16em;text-transform:uppercase" class="font-cert">\${esc(stu.peringkat)}</div>
        <div class="font-cert" style="font-size:14px;line-height:1.5;max-width:740px;color:#334155">\${esc(inst.keteranganKegiatan)}</div>
      </div>

      <div style="display:flex;align-items:flex-end;justify-content:space-between">
        <div class="font-cert" style="font-size:10.5px;font-weight:700;letter-spacing:0.12em;color:\${t.primary};text-transform:uppercase">\${STATE.visuals.showSeal ? 'TERVERIFIKASI RESMI · ' + esc(inst.namaSekolah) : ''}</div>
        <div class="font-cert" style="width:330px;font-size:12.5px;line-height:1.35">
          <div>\${esc(inst.tempatTanggal)}</div>
          <div style="font-weight:600;color:\${t.primary};margin-top:2px">Kepala \${esc(inst.namaSekolah)},</div>
          <div style="height:68px;display:flex;align-items:center;margin:4px 0">\${sigHtml}</div>
          <div style="font-weight:700;text-decoration:underline;color:\${t.primary}">\${esc(inst.namaKepsek)}</div>
          <div style="font-size:11.5px;margin-top:2px">\${esc(inst.pangkatGolongan)}</div>
          <div style="font-size:11.5px;font-weight:500">NIP \${esc(inst.nip)}</div>
        </div>
      </div>
    </div>
  </div>\`;
}

function applyAutoShrink(rootEl) {
  rootEl.querySelectorAll('[data-shrink-box]').forEach(box => {
    const span = box.querySelector('[data-shrink-text]');
    if (!span) return;
    const max = Number(span.dataset.max || 36);
    const min = Number(span.dataset.min || 12);
    const w = box.clientWidth;
    if (w <= 0) return;
    let lo = min, hi = max, best = min;
    span.style.fontSize = max + 'px';
    if (span.scrollWidth <= w) return;
    while (hi - lo > 0.4) {
      const mid = (lo + hi) / 2;
      span.style.fontSize = mid + 'px';
      if (span.scrollWidth <= w) { best = mid; lo = mid; } else { hi = mid; }
    }
    span.style.fontSize = Math.max(min, Math.floor(best * 10) / 10) + 'px';
  });
}

function renderPreview() {
  const paper = PAPERS[STATE.printConfig.paperSize] || PAPERS.A4;
  document.getElementById('paperBadge').textContent = \`\${STATE.printConfig.paperSize} · \${paper.widthMm}×\${paper.heightMm} mm\`;
  const total = STATE.students.length;
  if (activeIndex >= total) activeIndex = Math.max(0, total - 1);
  document.getElementById('studentCounter').textContent = \`Siswa \${total ? activeIndex + 1 : 0} / \${total}\`;
  const stu = STATE.students[activeIndex] || { namaSiswa: 'Belum Ada Siswa', nisn: '', kelas: '-', konsentrasiKeahlian: '-', peringkat: 'PERINGKAT 1' };
  const stage = document.getElementById('previewStage');
  const pane = stage.parentElement;
  const availW = Math.max(300, pane.clientWidth - 40);
  const availH = Math.max(220, pane.clientHeight - 80);
  const scale = Math.min(availW / paper.widthPx, availH / paper.heightPx, 1);
  stage.style.width = (paper.widthPx * scale) + 'px';
  stage.style.height = (paper.heightPx * scale) + 'px';
  stage.innerHTML = \`<div style="transform:scale(\${scale});transform-origin:top left;width:\${paper.widthPx}px;height:\${paper.heightPx}px">\${buildCertHtml(stu, activeIndex)}</div>\`;
  applyAutoShrink(stage);
  renderPrintQueue();
}

function getPrintTargets() {
  const list = STATE.students;
  if (!list.length) return [];
  if (STATE.printConfig.scope === 'active') return [{ stu: list[activeIndex], idx: activeIndex }];
  if (STATE.printConfig.scope === 'all') return list.map((stu, idx) => ({ stu, idx }));
  const s = Math.max(1, Math.min(list.length, STATE.printConfig.rangeStart || 1));
  const e = Math.max(s, Math.min(list.length, STATE.printConfig.rangeEnd || list.length));
  return list.slice(s - 1, e).map((stu, off) => ({ stu, idx: s - 1 + off }));
}

function getPrintFilename() {
  const targets = getPrintTargets();
  if (!targets.length) return DEFAULT_DOC_TITLE;
  const clean = (v) => String(v || '').replace(/[\\\\/:*?"<>|]+/g, '-').replace(/\\s+/g, ' ').trim();
  const first = targets[0].stu;
  const nama = clean(first.namaSiswa) || 'Siswa';
  const kelas = clean(first.kelas);
  const base = kelas && kelas !== '-' ? nama + '_' + kelas : nama;
  return targets.length === 1 ? base : base + '_dan_' + (targets.length - 1) + '_lainnya';
}

function renderPrintQueue() {
  const paper = PAPERS[STATE.printConfig.paperSize] || PAPERS.A4;
  const t = THEMES[STATE.visuals.theme] || THEMES['navy-gold'];
  document.getElementById('dynamic-page-css').textContent = \`@media print { @page { size: \${paper.widthMm}mm \${paper.heightMm}mm; margin: 0mm; } }\`;
  const items = getPrintTargets();
  const isSafe = STATE.printConfig.marginMode === 'safe';
  const safeScale = isSafe ? Math.min((paper.widthMm - 10) / paper.widthMm, (paper.heightMm - 10) / paper.heightMm) : 1;
  const printRoot = document.getElementById('printRoot');
  const innerStyle = isSafe ? \`width:\${paper.widthPx}px;height:\${paper.heightPx}px;transform:scale(\${safeScale});transform-origin:center center\` : \`width:\${paper.widthPx}px;height:\${paper.heightPx}px\`;
  printRoot.innerHTML = items.map(({ stu, idx }) => \`<div class="print-page" style="width:\${paper.widthMm}mm;height:\${paper.heightMm - 0.15}mm;background:\${isSafe ? '#fff' : t.bg}"><div style="\${innerStyle}">\${buildCertHtml(stu, idx)}</div></div>\`).join('');
  applyAutoShrink(printRoot);
}

function switchTab(tab) {
  activeTab = tab;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  renderSidebar();
}

function prevStudent() { if (STATE.students.length) { activeIndex = (activeIndex - 1 + STATE.students.length) % STATE.students.length; renderPreview(); if (activeTab==='siswa'||activeTab==='cetak') renderSidebar(); } }
function nextStudent() { if (STATE.students.length) { activeIndex = (activeIndex + 1) % STATE.students.length; renderPreview(); if (activeTab==='siswa'||activeTab==='cetak') renderSidebar(); } }
function triggerPrint() { renderPrintQueue(); document.title = getPrintFilename(); window.print(); }

function renderSidebar() {
  const body = document.getElementById('panelBody');
  const inst = STATE.institution;
  if (activeTab === 'instansi') {
    body.innerHTML = \`
      <div class="field"><label>Baris Kop 1</label><input value="\${esc(inst.kopBaris1)}" oninput="STATE.institution.kopBaris1=this.value;renderPreview()"/></div>
      <div class="field"><label>Baris Kop 2</label><input value="\${esc(inst.kopBaris2)}" oninput="STATE.institution.kopBaris2=this.value;renderPreview()"/></div>
      <div class="field"><label>Nama Sekolah (Baris Kop 3)</label><input value="\${esc(inst.namaSekolah)}" oninput="STATE.institution.namaSekolah=this.value;renderPreview()"/></div>
      <div class="field"><label>Baris Kop 4 (Alamat)</label><input value="\${esc(inst.kopBaris4)}" oninput="STATE.institution.kopBaris4=this.value;renderPreview()"/></div>
      <div class="field"><label>Baris Kop 5 (Telp, Laman & Pos-el)</label><input value="\${esc(inst.kopBaris5)}" oninput="STATE.institution.kopBaris5=this.value;renderPreview()"/></div>
      <div class="grid2">
        <div class="field"><label>Judul Piagam</label><input value="\${esc(inst.judulPiagam)}" oninput="STATE.institution.judulPiagam=this.value;renderPreview()"/></div>
        <div class="field"><label>Nomor Surat</label><input class="font-mono" value="\${esc(inst.nomorSurat)}" oninput="STATE.institution.nomorSurat=this.value;renderPreview()"/></div>
      </div>
      <div class="field"><label>Keterangan Kegiatan</label><textarea rows="2" oninput="STATE.institution.keteranganKegiatan=this.value;renderPreview()">\${esc(inst.keteranganKegiatan)}</textarea></div>
      <div class="field"><label>Tempat & Tanggal</label><input value="\${esc(inst.tempatTanggal)}" oninput="STATE.institution.tempatTanggal=this.value;renderPreview()"/></div>
      <div class="field"><label>Nama Kepala Sekolah</label><input value="\${esc(inst.namaKepsek)}" oninput="STATE.institution.namaKepsek=this.value;renderPreview()"/></div>
      <div class="grid2">
        <div class="field"><label>Pangkat / Golongan</label><input value="\${esc(inst.pangkatGolongan)}" oninput="STATE.institution.pangkatGolongan=this.value;renderPreview()"/></div>
        <div class="field"><label>NIP</label><input class="font-mono" value="\${esc(inst.nip)}" oninput="STATE.institution.nip=this.value;renderPreview()"/></div>
      </div>\`;
  } else if (activeTab === 'siswa') {
    body.innerHTML = \`
      <div class="card">
        <div style="font-size:12px;font-weight:700;margin-bottom:8px">Impor CSV / Copy-Paste Excel</div>
        <input type="file" accept=".csv,.txt" onchange="importCsvFile(event)" style="font-size:11px;margin-bottom:8px"/>
        <textarea id="pasteBox" rows="3" placeholder="Tempel tabel Excel / Sheets (NAMA_SISWA, NISN, KELAS, KONSENTRASI_KEAHLIAN, PERINGKAT)" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;font-size:11px"></textarea>
        <div style="display:flex;gap:8px;margin-top:8px">
          <button class="btn btn-sm" onclick="importPaste(true)">Ganti Semua</button>
          <button class="btn btn-sm" onclick="importPaste(false)">Tambahkan</button>
        </div>
      </div>
      <div class="student-list">
        \${STATE.students.map((s, i) => \`<div class="student-row \${i===activeIndex?'active':''}" onclick="activeIndex=\${i};renderPreview();renderSidebar()">
          <div><strong>\${i+1}. \${esc(s.namaSiswa)}</strong><div style="font-size:11px;opacity:.8">\${s.nisn ? 'NISN ' + esc(s.nisn) + ' · ' : ''}\${esc(s.kelas)} · \${esc(s.konsentrasiKeahlian)} · \${esc(s.peringkat)}</div></div>
          <button class="btn btn-sm" onclick="event.stopPropagation();STATE.students.splice(\${i},1);renderPreview();renderSidebar()">Hapus</button>
        </div>\`).join('')}
      </div>\`;
  } else if (activeTab === 'desain') {
    body.innerHTML = \`
      <div class="field"><label>Tema Vektor (\${Object.keys(THEMES).length} Pilihan)</label>
        <select onchange="STATE.visuals.theme=this.value;renderPreview()">
          \${Object.keys(THEMES).map(id => \`<option value="\${id}" \${STATE.visuals.theme===id?'selected':''}>\${THEMES[id].name}</option>\`).join('')}
        </select>
      </div>
      <div class="field"><label>Gaya Huruf Nama Siswa</label>
        <select onchange="STATE.visuals.nameFont=this.value;renderPreview()">
          <option value="serif" \${STATE.visuals.nameFont==='serif'?'selected':''}>Playfair Display (Serif Formal)</option>
          <option value="script" \${STATE.visuals.nameFont==='script'?'selected':''}>Great Vibes (Kaligrafi)</option>
          <option value="sans" \${STATE.visuals.nameFont==='sans'?'selected':''}>Montserrat Bold (Modern Tegas)</option>
        </select>
      </div>
      <div class="card">
        <div class="field"><label><input type="checkbox" \${STATE.visuals.showCenterLogoWatermark!==false?'checked':''} onchange="STATE.visuals.showCenterLogoWatermark=this.checked;renderPreview();renderSidebar()"/> Logo SMK Transparan di Tengah</label></div>
        \${STATE.visuals.showCenterLogoWatermark!==false ? \`<div class="field"><label>Transparansi Logo Tengah (\${STATE.visuals.centerLogoOpacity ?? 10}%)</label><input type="range" min="4" max="25" step="1" value="\${STATE.visuals.centerLogoOpacity ?? 10}" oninput="STATE.visuals.centerLogoOpacity=Number(this.value);renderPreview();this.previousElementSibling.textContent='Transparansi Logo Tengah ('+this.value+'%)'"/></div>\` : ''}
        <div class="field"><label>Unggah Logo Kiri</label><input type="file" accept="image/*" onchange="uploadAsset(event,'leftLogoDataUrl')"/></div>
        <div class="field"><label>Ukuran Logo Kiri (\${STATE.visuals.leftLogoScale||112}%)</label><input type="range" min="70" max="160" step="2" value="\${STATE.visuals.leftLogoScale||112}" oninput="STATE.visuals.leftLogoScale=Number(this.value);renderPreview();this.previousElementSibling.textContent='Ukuran Logo Kiri ('+this.value+'%)'"/></div>
        <div class="field"><label>Unggah Logo Kanan</label><input type="file" accept="image/*" onchange="uploadAsset(event,'rightLogoDataUrl')"/></div>
        <div class="field"><label>Ukuran Logo Kanan (\${STATE.visuals.rightLogoScale||100}%)</label><input type="range" min="70" max="160" step="2" value="\${STATE.visuals.rightLogoScale||100}" oninput="STATE.visuals.rightLogoScale=Number(this.value);renderPreview();this.previousElementSibling.textContent='Ukuran Logo Kanan ('+this.value+'%)'"/></div>
        <div class="field"><label>Unggah TTD & Stempel Kepala Sekolah (PNG)</label><input type="file" accept="image/*" onchange="uploadAsset(event,'signatureDataUrl')"/></div>
      </div>\`;
  } else {
    body.innerHTML = \`
      <div class="field"><label>Ukuran Kertas</label>
        <select onchange="STATE.printConfig.paperSize=this.value;renderPreview()">
          <option value="A4" \${STATE.printConfig.paperSize==='A4'?'selected':''}>A4 Landscape (297 × 210 mm)</option>
          <option value="F4" \${STATE.printConfig.paperSize==='F4'?'selected':''}>F4 / Folio Landscape (330 × 215 mm)</option>
        </select>
      </div>
      <div class="field"><label>Cakupan Cetak</label>
        <select onchange="STATE.printConfig.scope=this.value;renderPreview();renderSidebar()">
          <option value="active" \${STATE.printConfig.scope==='active'?'selected':''}>Cetak Piagam Aktif (1 halaman)</option>
          <option value="all" \${STATE.printConfig.scope==='all'?'selected':''}>Cetak Semua Piagam (Bulk Print)</option>
          <option value="range" \${STATE.printConfig.scope==='range'?'selected':''}>Cetak Rentang Nomor</option>
        </select>
      </div>
      \${STATE.printConfig.scope==='range' ? \`<div class="grid2">
        <div class="field"><label>Dari Nomor</label><input type="number" min="1" value="\${STATE.printConfig.rangeStart}" oninput="STATE.printConfig.rangeStart=Number(this.value)||1;renderPrintQueue()"/></div>
        <div class="field"><label>Sampai Nomor</label><input type="number" min="1" value="\${STATE.printConfig.rangeEnd}" oninput="STATE.printConfig.rangeEnd=Number(this.value)||1;renderPrintQueue()"/></div>
      </div>\` : ''}
      <div class="field"><label>Margin Cetak</label>
        <select onchange="STATE.printConfig.marginMode=this.value;renderPrintQueue()">
          <option value="full" \${STATE.printConfig.marginMode==='full'?'selected':''}>Full Bleed (0 mm)</option>
          <option value="safe" \${STATE.printConfig.marginMode==='safe'?'selected':''}>Margin Aman (5 mm)</option>
        </select>
      </div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:10px" onclick="triggerPrint()">Cetak / Simpan PDF</button>
      <div style="margin-top:8px;font-size:11px;color:#475569">Nama file PDF: <strong style="color:#0f172a">\${esc(getPrintFilename())}.pdf</strong></div>
    \`;
  }
}

function parseRows(text) {
  const lines = text.replace(/^\\uFEFF/, '').split(/\\r?\\n/).filter(l => l.trim());
  if (!lines.length) return [];
  const delim = lines[0].includes('\\t') ? '\\t' : ((lines[0].match(/;/g)||[]).length > (lines[0].match(/,/g)||[]).length ? ';' : ',');
  const rows = lines.map(l => l.split(delim).map(c => c.trim().replace(/^"|"$/g, '')));
  const hasHeader = /NAMA|NISN|KELAS|PERINGKAT/i.test(rows[0].join(' '));
  const start = hasHeader ? 1 : 0;
  let colMap = Math.max(...rows.map(r => r.length)) >= 5
    ? { nama: 0, nisn: 1, kelas: 2, konsentrasi: 3, peringkat: 4 }
    : { nama: 0, nisn: -1, kelas: 1, konsentrasi: 2, peringkat: 3 };
  if (hasHeader) {
    const hdr = rows[0].map(h => h.toUpperCase().replace(/[\\s\\-]+/g, '_'));
    const idx = (pats, fb) => { const f = hdr.findIndex(h => pats.some(p => h.includes(p))); return f !== -1 ? f : fb; };
    const nisnIdx = idx(['NISN', 'NO_INDUK', 'NIS'], -1);
    const hasNisn = nisnIdx !== -1;
    colMap = {
      nama: idx(['NAMA_SISWA', 'NAMA_LENGKAP', 'NAMA'], 0),
      nisn: nisnIdx,
      kelas: idx(['KELAS', 'ROMBEL'], hasNisn ? 2 : 1),
      konsentrasi: idx(['KONSENTRASI', 'JURUSAN'], hasNisn ? 3 : 2),
      peringkat: idx(['PERINGKAT', 'JUARA', 'PREDIKAT'], hasNisn ? 4 : 3)
    };
  }
  return rows.slice(start).map((r, i) => ({
    id: 'imp-' + Date.now() + '-' + i,
    namaSiswa: r[colMap.nama] || 'Siswa',
    nisn: colMap.nisn >= 0 ? (r[colMap.nisn] || '') : '',
    kelas: r[colMap.kelas] || '-',
    konsentrasiKeahlian: r[colMap.konsentrasi] || '-',
    peringkat: r[colMap.peringkat] || 'PERINGKAT 1'
  }));
}

function importCsvFile(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = ev => { const recs = parseRows(String(ev.target.result||'')); if (recs.length) { STATE.students = recs; activeIndex = 0; renderPreview(); renderSidebar(); } };
  r.readAsText(f, 'UTF-8');
}

function importPaste(replace) {
  const txt = document.getElementById('pasteBox').value;
  const recs = parseRows(txt);
  if (!recs.length) return;
  STATE.students = replace ? recs : STATE.students.concat(recs);
  activeIndex = 0; renderPreview(); renderSidebar();
}

function uploadAsset(e, key) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = ev => { STATE.visuals[key] = String(ev.target.result||''); renderPreview(); };
  r.readAsDataURL(f);
}

window.addEventListener('resize', renderPreview);
window.addEventListener('beforeprint', () => { document.title = getPrintFilename(); });
window.addEventListener('afterprint', () => { document.title = DEFAULT_DOC_TITLE; });
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(renderPreview);
}
renderSidebar();
renderPreview();
</script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Generator-Piagam-SMKN1-Sidayu.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
