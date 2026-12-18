import { StudentRecord } from '../types';

export function createStudentId(): string {
  return `stu-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Splits a single CSV/TSV line respecting quoted fields.
 */
function splitDelimitedLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    const next = line[i + 1];

    if (ch === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function detectDelimiter(sampleLines: string[], preferTab: boolean): string {
  if (preferTab && sampleLines.some((l) => l.includes('\t'))) {
    return '\t';
  }
  let commaCount = 0;
  let semiCount = 0;
  let tabCount = 0;

  for (const line of sampleLines.slice(0, 5)) {
    commaCount += (line.match(/,/g) || []).length;
    semiCount += (line.match(/;/g) || []).length;
    tabCount += (line.match(/\t/g) || []).length;
  }

  if (tabCount >= semiCount && tabCount >= commaCount && tabCount > 0) {
    return '\t';
  }
  if (semiCount > commaCount) {
    return ';';
  }
  return ',';
}

function normalizeHeaderKey(raw: string): string {
  return raw
    .replace(/^\uFEFF/, '')
    .trim()
    .toUpperCase()
    .replace(/[\s\-]+/g, '_');
}

function isHeaderRow(cells: string[]): boolean {
  if (cells.length === 0) return false;
  const joined = cells.map(normalizeHeaderKey).join('|');
  return (
    joined.includes('NAMA_SISWA') ||
    joined.includes('NAMA') ||
    joined.includes('NISN') ||
    joined.includes('KONSENTRASI') ||
    joined.includes('PERINGKAT') ||
    joined.includes('KELAS')
  );
}

/**
 * Parses CSV or pasted Excel/Google Sheets text into StudentRecord[].
 */
export function parseStudentText(
  rawText: string,
  preferTab = false
): { records: StudentRecord[]; delimiterUsed: string } {
  const cleaned = rawText.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  let lines = cleaned
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  // Skip Excel's optional sep=; or sep=, directive line
  if (lines.length > 0 && /^sep\s*=\s*[;,\t]$/i.test(lines[0].trim())) {
    lines = lines.slice(1);
  }

  if (lines.length === 0) {
    return { records: [], delimiterUsed: ';' };
  }

  const delimiter = detectDelimiter(lines, preferTab);
  const parsedRows = lines.map((line) => splitDelimitedLine(line, delimiter));

  let startIndex = 0;
  const maxCols = Math.max(...parsedRows.map((r) => r.length));
  let colMap =
    maxCols >= 5
      ? { nama: 0, nisn: 1, kelas: 2, konsentrasi: 3, peringkat: 4 }
      : { nama: 0, nisn: -1, kelas: 1, konsentrasi: 2, peringkat: 3 };

  if (parsedRows.length > 0 && isHeaderRow(parsedRows[0])) {
    startIndex = 1;
    const headers = parsedRows[0].map(normalizeHeaderKey);
    const findIdx = (patterns: string[], fallback: number): number => {
      const idx = headers.findIndex((h) => patterns.some((p) => h.includes(p)));
      return idx !== -1 ? idx : fallback;
    };
    const nisnIdx = findIdx(['NISN', 'NO_INDUK', 'NIS'], -1);
    const hasNisnCol = nisnIdx !== -1;
    colMap = {
      nama: findIdx(['NAMA_SISWA', 'NAMA_LENGKAP', 'NAMA'], 0),
      nisn: nisnIdx,
      kelas: findIdx(['KELAS', 'ROMBEL'], hasNisnCol ? 2 : 1),
      konsentrasi: findIdx(
        ['KONSENTRASI_KEAHLIAN', 'KONSENTRASI', 'JURUSAN', 'KOMPETENSI'],
        hasNisnCol ? 3 : 2
      ),
      peringkat: findIdx(
        ['PERINGKAT', 'JUARA', 'PREDIKAT', 'PRESTASI'],
        hasNisnCol ? 4 : 3
      ),
    };
  }

  const records: StudentRecord[] = [];
  for (let i = startIndex; i < parsedRows.length; i++) {
    const row = parsedRows[i];
    const namaSiswa = (row[colMap.nama] ?? '').trim();
    const nisn = colMap.nisn >= 0 ? (row[colMap.nisn] ?? '').trim() : '';
    const kelas = (row[colMap.kelas] ?? '').trim();
    const konsentrasiKeahlian = (row[colMap.konsentrasi] ?? '').trim();
    const peringkat = (row[colMap.peringkat] ?? '').trim();

    if (!namaSiswa && !nisn && !kelas && !konsentrasiKeahlian && !peringkat) {
      continue;
    }

    records.push({
      id: createStudentId(),
      namaSiswa: namaSiswa || 'Nama Siswa',
      nisn,
      kelas: kelas || '-',
      konsentrasiKeahlian: konsentrasiKeahlian || '-',
      peringkat: peringkat || 'PERINGKAT 1',
    });
  }

  return { records, delimiterUsed: delimiter };
}

export function downloadCsvTemplate(): void {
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

  // Use semicolon delimiter + UTF-8 BOM so Indonesian Excel opens each field in its own column
  const csvContent =
    '\uFEFF' +
    rows
      .map((cols) =>
        cols
          .map((val) => {
            const escaped = val.replace(/"/g, '""');
            return /[",;\n]/.test(escaped) ? `"${escaped}"` : escaped;
          })
          .join(';')
      )
      .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'template_data_siswa_smkn1_sidayu.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
