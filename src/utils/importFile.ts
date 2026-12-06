import { parseCsv } from './csv';
import { decodeReportBuffer, parseHtmlRows, parsePositionsFromRows } from './mt5Report';

export type ImportFormat = 'mt5' | 'journal';
export type ImportSource = 'HTML' | 'Excel' | 'CSV';

export interface LoadedImportFile {
  rows: string[][];
  source: ImportSource;
  format: ImportFormat;
}

export const ACCEPTED_IMPORT_EXTENSIONS = '.html,.htm,.xlsx,.csv,.tsv,.txt';
const LEGACY_EXCEL = /\.xls$/i;
const EXCEL = /\.xlsx$/i;
const HTML = /\.html?$/i;

type CellValue = string | number | boolean | Date | null | undefined;

const pad = (value: number) => String(value).padStart(2, '0');

export function cellToText(value: CellValue): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) {
    return `${value.getUTCFullYear()}.${pad(value.getUTCMonth() + 1)}.${pad(value.getUTCDate())} ${pad(value.getUTCHours())}:${pad(value.getUTCMinutes())}:${pad(value.getUTCSeconds())}`;
  }
  return String(value).trim();
}

async function readExcelRows(file: File): Promise<string[][]> {
  const { readSheet } = await import('read-excel-file/browser');
  const rows = await readSheet(file);
  return rows.map((row) => row.map((cell) => cellToText(cell)));
}

export function detectFormat(rows: string[][]): ImportFormat {
  return parsePositionsFromRows(rows).length > 0 ? 'mt5' : 'journal';
}

export async function loadImportFile(file: File): Promise<LoadedImportFile> {
  if (LEGACY_EXCEL.test(file.name)) {
    throw new Error('File .xls (Excel 97-2003) chưa hỗ trợ. Mở bằng Excel và lưu lại thành .xlsx hoặc .csv.');
  }
  let rows: string[][];
  let source: ImportSource;
  if (EXCEL.test(file.name)) {
    rows = await readExcelRows(file);
    source = 'Excel';
  } else if (HTML.test(file.name)) {
    rows = parseHtmlRows(decodeReportBuffer(await file.arrayBuffer()));
    source = 'HTML';
  } else {
    rows = parseCsv(decodeReportBuffer(await file.arrayBuffer()));
    source = 'CSV';
  }
  if (!rows.length) throw new Error('File trống hoặc không đọc được.');
  return { rows, source, format: detectFormat(rows) };
}
