import { StudentRecord } from '../types';
import { createStudentId } from './csvParser';

// --- CRC32 Table for valid ZIP (.xlsx) generation ---
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function colLetter(idx: number): string {
  let s = '';
  let n = idx + 1;
  while (n > 0) {
    const rem = (n - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function getDosDateTime(date = new Date()): { dosTime: number; dosDate: number } {
  const year = Math.max(1980, date.getFullYear());
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = Math.floor(date.getSeconds() / 2);
  const dosTime = (hours << 11) | (minutes << 5) | seconds;
  const dosDate = ((year - 1980) << 9) | (month << 5) | day;
  return { dosTime, dosDate };
}

function buildZipStore(files: { name: string; data: Uint8Array }[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  const { dosTime, dosDate } = getDosDateTime();
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const crc = crc32(file.data);
    const size = file.data.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed (2.0)
    lv.setUint16(6, 0x0800, true); // UTF-8 flag
    lv.setUint16(8, 0, true); // Compression method 0 (Store)
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, file.data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central directory signature
    cv.setUint16(4, 20, true); // Version made by
    cv.setUint16(6, 20, true); // Version needed
    cv.setUint16(8, 0x0800, true); // UTF-8 flag
    cv.setUint16(10, 0, true); // Method Store
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + size;
  }

  const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const part of localParts) {
    out.set(part, pos);
    pos += part.length;
  }
  for (const part of centralParts) {
    out.set(part, pos);
    pos += part.length;
  }
  out.set(eocd, pos);
  return out;
}

export function buildExcelTemplateBytes(): Uint8Array {
  const rows = [
    ['NAMA_SISWA', 'NISN', 'KELAS', 'KONSENTRASI_KEAHLIAN', 'PERINGKAT'],
    [
      'Ahmad Fathurrohman Al-Farizi',
      '0084129301',
      'XI TKJ 1',
      'Teknik Komputer dan Jaringan',
      'PERINGKAT 1',
    ],
    [
      'Siti Nur Aisyah Rahmawati',
      '0075382914',
      'XII TKR 2',
      'Teknik Kendaraan Ringan',
      'PERINGKAT 1',
    ],
    [
      'Muhammad Rizky Pratama Putra',
      '0091847263',
      'X DKV 1',
      'Desain Komunikasi Visual',
      'PERINGKAT 2',
    ],
    [
      'Nadia Putri Kusuma Wardani',
      '0086471925',
      'XI AKL 1',
      'Akuntansi dan Keuangan Lembaga',
      'PERINGKAT 3',
    ],
  ];

  // Build standard OOXML sharedStrings table so Excel, LibreOffice, WPS, & Google Sheets open cleanly without repair prompts
  const stringList: string[] = [];
  const stringIndex = new Map<string, number>();
  const getSharedIdx = (val: string): number => {
    const existing = stringIndex.get(val);
    if (existing !== undefined) return existing;
    const idx = stringList.length;
    stringList.push(val);
    stringIndex.set(val, idx);
    return idx;
  };

  const rowsXml = rows
    .map((cells, rIdx) => {
      const cellsXml = cells
        .map((val, cIdx) => {
          const ref = `${colLetter(cIdx)}${rIdx + 1}`;
          // Style 1: Header; Style 3: Text '@' format for NISN column (keeps leading zeros); Style 2: General data cell
          const styleId = rIdx === 0 ? '1' : cIdx === 1 ? '3' : '2';
          const sIdx = getSharedIdx(val);
          return `<c r="${ref}" s="${styleId}" t="s"><v>${sIdx}</v></c>`;
        })
        .join('');
      return `<row r="${rIdx + 1}" spans="1:5"${rIdx === 0 ? ' ht="24" customHeight="1"' : ' ht="20" customHeight="1"'}>${cellsXml}</row>`;
    })
    .join('');

  const totalCount = rows.reduce((sum, r) => sum + r.length, 0);
  const sharedStringsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${totalCount}" uniqueCount="${stringList.length}">
${stringList
  .map((str) => {
    const needsPreserve = /^\s|\s$|\n|\t/.test(str);
    return `  <si><t${needsPreserve ? ' xml:space="preserve"' : ''}>${escapeXml(str)}</t></si>`;
  })
  .join('\n')}
</sst>`;

  const isoNow = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`;

  const corePropsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>Template Data Siswa - SMK Negeri 1 Sidayu</dc:title>
  <dc:creator>SMK Negeri 1 Sidayu</dc:creator>
  <cp:lastModifiedBy>SMK Negeri 1 Sidayu</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">${isoNow}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${isoNow}</dcterms:modified>
</cp:coreProperties>`;

  const appPropsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>Microsoft Excel</Application>
  <Company>SMK Negeri 1 Sidayu</Company>
  <TitlesOfParts>
    <vt:vector size="1" baseType="lpstr">
      <vt:lpstr>Data Siswa</vt:lpstr>
    </vt:vector>
  </TitlesOfParts>
</Properties>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <fileVersion appName="xl" lastEdited="7" lowestEdited="7" rupBuild="26930"/>
  <workbookPr defaultThemeVersion="166925"/>
  <bookViews>
    <workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="12000"/>
  </bookViews>
  <sheets>
    <sheet name="Data Siswa" sheetId="1" r:id="rId1"/>
  </sheets>
  <calcPr calcId="191029"/>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
</Relationships>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><color rgb="FF1E293B"/><name val="Calibri"/><family val="2"/></font>
    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0F2347"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="thin"><color rgb="FFCBD5E1"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="4">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
    <xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
  </cellXfs>
  <cellStyles count="1">
    <cellStyle name="Normal" xfId="0" builtinId="0"/>
  </cellStyles>
</styleSheet>`;

  const sheet1Xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:E${rows.length}"/>
  <sheetViews>
    <sheetView tabSelected="1" workbookViewId="0">
      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
      <selection pane="bottomLeft" activeCell="A2" sqref="A2"/>
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="18"/>
  <cols>
    <col min="1" max="1" width="34" customWidth="1"/>
    <col min="2" max="2" width="16" style="3" customWidth="1"/>
    <col min="3" max="3" width="14" customWidth="1"/>
    <col min="4" max="4" width="34" customWidth="1"/>
    <col min="5" max="5" width="18" customWidth="1"/>
  </cols>
  <sheetData>${rowsXml}</sheetData>
  <pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>
</worksheet>`;

  const enc = new TextEncoder();
  return buildZipStore([
    { name: '[Content_Types].xml', data: enc.encode(contentTypesXml) },
    { name: '_rels/.rels', data: enc.encode(rootRelsXml) },
    { name: 'docProps/core.xml', data: enc.encode(corePropsXml) },
    { name: 'docProps/app.xml', data: enc.encode(appPropsXml) },
    { name: 'xl/workbook.xml', data: enc.encode(workbookXml) },
    { name: 'xl/_rels/workbook.xml.rels', data: enc.encode(workbookRelsXml) },
    { name: 'xl/styles.xml', data: enc.encode(stylesXml) },
    { name: 'xl/sharedStrings.xml', data: enc.encode(sharedStringsXml) },
    { name: 'xl/worksheets/sheet1.xml', data: enc.encode(sheet1Xml) },
  ]);
}

export function downloadExcelTemplate(): void {
  const zipBytes = buildExcelTemplateBytes();
  const blob = new Blob([zipBytes.slice().buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'template_data_siswa_smkn1_sidayu.xlsx';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// --- Pure-browser .xlsx reader (supports real Excel/Sheets DEFLATE & Store ZIPs) ---
async function inflateRaw(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error(
      'Browser ini belum mendukung pembacaan .xlsx terkompresi. Gunakan file CSV atau tempel langsung dari Excel.'
    );
  }
  // Always copy slice into an exact-sized Uint8Array so Blob does NOT read the whole ZIP parent buffer!
  const exact = new Uint8Array(compressed.byteLength);
  exact.set(compressed);
  const stream = new Blob([exact]).stream().pipeThrough(
    new DecompressionStream('deflate-raw')
  );
  const buf = await new Response(stream).arrayBuffer();
  return new Uint8Array(buf);
}

function isOle2EncryptedWorkbook(bytes: Uint8Array): boolean {
  // CFB/OLE2 header: D0 CF 11 E0 A1 B1 1A E1 (used by legacy .xls AND password-encrypted .xlsx)
  return (
    bytes.length >= 8 &&
    bytes[0] === 0xd0 &&
    bytes[1] === 0xcf &&
    bytes[2] === 0x11 &&
    bytes[3] === 0xe0 &&
    bytes[4] === 0xa1 &&
    bytes[5] === 0xb1 &&
    bytes[6] === 0x1a &&
    bytes[7] === 0xe1
  );
}

function normalizeZipPath(name: string): string {
  return name.replace(/\\/g, '/').replace(/^\/+/, '');
}

async function readZipEntries(buffer: ArrayBuffer): Promise<Map<string, string>> {
  const bytes = new Uint8Array(buffer);

  if (isOle2EncryptedWorkbook(bytes)) {
    throw new Error(
      'File Excel ini terkunci password atau berformat .xls lama. Buka di Excel, hapus password proteksi, lalu simpan ulang sebagai Excel Workbook (.xlsx).'
    );
  }

  const view = new DataView(buffer);
  const decoder = new TextDecoder('utf-8');
  const entries = new Map<string, string>();

  // Locate End of Central Directory (0x06054b50)
  let eocdOffset = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error(
      'Format file .xlsx tidak dikenali. Pastikan file disimpan sebagai Excel Workbook (.xlsx) atau gunakan format CSV.'
    );
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  let cdOffset = view.getUint32(eocdOffset + 16, true);

  for (let i = 0; i < totalEntries; i++) {
    if (cdOffset + 46 > bytes.length || view.getUint32(cdOffset, true) !== 0x02014b50) {
      break;
    }
    const gpFlag = view.getUint16(cdOffset + 8, true);
    const method = view.getUint16(cdOffset + 10, true);
    const compSize = view.getUint32(cdOffset + 20, true);
    const nameLen = view.getUint16(cdOffset + 28, true);
    const extraLen = view.getUint16(cdOffset + 30, true);
    const commentLen = view.getUint16(cdOffset + 32, true);
    const localOffset = view.getUint32(cdOffset + 42, true);
    const rawName = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
    const name = normalizeZipPath(rawName);

    cdOffset += 46 + nameLen + extraLen + commentLen;

    const needed =
      name === 'xl/sharedStrings.xml' ||
      name === 'xl/workbook.xml' ||
      name === 'xl/_rels/workbook.xml.rels' ||
      name.startsWith('xl/worksheets/');

    if (needed && localOffset + 30 <= bytes.length) {
      if ((gpFlag & 0x01) !== 0) {
        throw new Error(
          'Arsip .xlsx dienkripsi dengan password. Hapus proteksi password di Excel lalu simpan ulang.'
        );
      }
      const localNameLen = view.getUint16(localOffset + 26, true);
      const localExtraLen = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + localNameLen + localExtraLen;
      const dataEnd = Math.min(bytes.length, dataStart + compSize);
      const rawSlice = bytes.slice(dataStart, dataEnd);
      const unpacked =
        method === 0 ? rawSlice : method === 8 ? await inflateRaw(rawSlice) : null;
      if (unpacked) {
        entries.set(name, decoder.decode(unpacked));
      }
    }
  }

  return entries;
}

function resolveFirstSheetXml(
  entries: Map<string, string>,
  parser: DOMParser
): string | null {
  const wbXml = entries.get('xl/workbook.xml');
  const relsXml = entries.get('xl/_rels/workbook.xml.rels');

  if (wbXml && relsXml) {
    const wbDoc = parser.parseFromString(wbXml, 'application/xml');
    const relsDoc = parser.parseFromString(relsXml, 'application/xml');
    const firstSheet = wbDoc.getElementsByTagName('sheet')[0];
    const rId =
      firstSheet?.getAttribute('r:id') ||
      firstSheet?.getAttributeNS(
        'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
        'id'
      );
    if (rId) {
      const relNodes = Array.from(relsDoc.getElementsByTagName('Relationship'));
      const matched = relNodes.find((n) => n.getAttribute('Id') === rId);
      const target = matched?.getAttribute('Target');
      if (target) {
        const cleaned = normalizeZipPath(target);
        const fullPath = cleaned.startsWith('xl/') ? cleaned : `xl/${cleaned}`;
        const hit = entries.get(fullPath);
        if (hit) return hit;
      }
    }
  }

  return (
    entries.get('xl/worksheets/sheet1.xml') ??
    Array.from(entries.entries()).find(
      ([k]) => k.startsWith('xl/worksheets/') && k.endsWith('.xml')
    )?.[1] ??
    null
  );
}

function colIndexFromRef(ref: string): number {
  const letters = ref.replace(/[0-9]/g, '').toUpperCase();
  let col = 0;
  for (let i = 0; i < letters.length; i++) {
    col = col * 26 + (letters.charCodeAt(i) - 64);
  }
  return Math.max(0, col - 1);
}

function extractSharedString(si: Element): string {
  // Ignore phonetic ruby guides (<rPh>) so Japanese/annotated strings don't corrupt names
  const parts: string[] = [];
  for (const child of Array.from(si.children)) {
    if (child.localName === 't') {
      parts.push(child.textContent || '');
    } else if (child.localName === 'r') {
      const tNodes = Array.from(child.children).filter((c) => c.localName === 't');
      for (const t of tNodes) parts.push(t.textContent || '');
    }
  }
  return parts.join('');
}

export async function parseXlsxFile(file: File): Promise<StudentRecord[]> {
  const buffer = await file.arrayBuffer();
  return parseXlsxBuffer(buffer);
}

export async function parseXlsxBuffer(buffer: ArrayBuffer): Promise<StudentRecord[]> {
  const entries = await readZipEntries(buffer);
  const parser = new DOMParser();

  const sharedStrings: string[] = [];
  const ssXml = entries.get('xl/sharedStrings.xml');
  if (ssXml) {
    const doc = parser.parseFromString(ssXml, 'application/xml');
    const siNodes = Array.from(doc.getElementsByTagName('si'));
    for (const si of siNodes) {
      sharedStrings.push(extractSharedString(si));
    }
  }

  const sheetXml = resolveFirstSheetXml(entries, parser);
  if (!sheetXml) return [];

  const sheetDoc = parser.parseFromString(sheetXml, 'application/xml');
  const rowNodes = Array.from(sheetDoc.getElementsByTagName('row'));
  const matrix: string[][] = [];

  for (const rowNode of rowNodes) {
    const cells = Array.from(rowNode.getElementsByTagName('c'));
    const rowArr: string[] = [];
    for (let cIdx = 0; cIdx < cells.length; cIdx++) {
      const cell = cells[cIdx];
      const ref = cell.getAttribute('r');
      const colPos = ref ? colIndexFromRef(ref) : cIdx;
      const type = cell.getAttribute('t');

      let val = '';
      if (type === 's') {
        const vNode = cell.getElementsByTagName('v')[0];
        const idx = Number(vNode?.textContent ?? '-1');
        val = sharedStrings[idx] ?? '';
      } else if (type === 'inlineStr') {
        const tNodes = Array.from(cell.getElementsByTagName('t'));
        val = tNodes.map((t) => t.textContent || '').join('');
      } else if (type === 'str') {
        const vNode = cell.getElementsByTagName('v')[0];
        val = vNode?.textContent ?? '';
      } else {
        const vNode = cell.getElementsByTagName('v')[0];
        val = vNode?.textContent ?? '';
      }
      rowArr[colPos] = val.trim();
    }
    if (rowArr.some((v) => v && v.length > 0)) {
      matrix.push(rowArr);
    }
  }

  if (matrix.length === 0) return [];

  const firstJoined = (matrix[0] || []).join(' ').toUpperCase();
  const hasHeader =
    firstJoined.includes('NAMA') ||
    firstJoined.includes('NISN') ||
    firstJoined.includes('KELAS') ||
    firstJoined.includes('KONSENTRASI') ||
    firstJoined.includes('PERINGKAT');

  const maxCols = Math.max(...matrix.map((r) => r.length));
  let colMap =
    maxCols >= 5
      ? { nama: 0, nisn: 1, kelas: 2, konsentrasi: 3, peringkat: 4 }
      : { nama: 0, nisn: -1, kelas: 1, konsentrasi: 2, peringkat: 3 };
  let start = 0;

  if (hasHeader) {
    start = 1;
    const headers = matrix[0].map((h) =>
      (h || '').trim().toUpperCase().replace(/[\s\-]+/g, '_')
    );
    const findIdx = (patterns: string[], fb: number) => {
      const idx = headers.findIndex((h) => patterns.some((p) => h.includes(p)));
      return idx !== -1 ? idx : fb;
    };
    const nisnIdx = findIdx(['NISN', 'NO_INDUK', 'NIS'], -1);
    const hasNisnCol = nisnIdx !== -1;
    colMap = {
      nama: findIdx(['NAMA_SISWA', 'NAMA_LENGKAP', 'NAMA'], 0),
      nisn: nisnIdx,
      kelas: findIdx(['KELAS', 'ROMBEL'], hasNisnCol ? 2 : 1),
      konsentrasi: findIdx(
        ['KONSENTRASI_KEAHLIAN', 'KONSENTRASI', 'JURUSAN'],
        hasNisnCol ? 3 : 2
      ),
      peringkat: findIdx(
        ['PERINGKAT', 'JUARA', 'PREDIKAT'],
        hasNisnCol ? 4 : 3
      ),
    };
  }

  const records: StudentRecord[] = [];
  for (let i = start; i < matrix.length; i++) {
    const r = matrix[i];
    const namaSiswa = (r[colMap.nama] ?? '').trim();
    const nisn = colMap.nisn >= 0 ? (r[colMap.nisn] ?? '').trim() : '';
    const kelas = (r[colMap.kelas] ?? '').trim();
    const konsentrasiKeahlian = (r[colMap.konsentrasi] ?? '').trim();
    const peringkat = (r[colMap.peringkat] ?? '').trim();
    if (!namaSiswa && !nisn && !kelas && !konsentrasiKeahlian && !peringkat) continue;

    records.push({
      id: createStudentId(),
      namaSiswa: namaSiswa || 'Nama Siswa',
      nisn,
      kelas: kelas || '-',
      konsentrasiKeahlian: konsentrasiKeahlian || '-',
      peringkat: peringkat || 'PERINGKAT 1',
    });
  }

  return records;
}
