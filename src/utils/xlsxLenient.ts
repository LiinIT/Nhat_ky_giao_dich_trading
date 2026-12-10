import { strFromU8, unzipSync } from 'fflate';

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const TAG = '(?:[\\w.-]+:)?';
const ROW_PATTERN = new RegExp(`<${TAG}row\\b[^>]*?(?:/>|>([\\s\\S]*?)</${TAG}row>)`, 'g');
const CELL_PATTERN = new RegExp(`<${TAG}c\\b([^>]*?)(?:/>|>([\\s\\S]*?)</${TAG}c>)`, 'g');
const SHARED_STRING_PATTERN = new RegExp(`<${TAG}si\\b[^>]*>([\\s\\S]*?)</${TAG}si>`, 'g');
const TEXT_PATTERN = new RegExp(`<${TAG}t\\b[^>]*>([\\s\\S]*?)</${TAG}t>`, 'g');
const VALUE_PATTERN = new RegExp(`<${TAG}v\\b[^>]*>([\\s\\S]*?)</${TAG}v>`);
const PHONETIC_PATTERN = new RegExp(`<${TAG}rPh\\b[\\s\\S]*?</${TAG}rPh>`, 'g');

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (match, code: string) => {
    if (code[0] === '#') {
      const value = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isNaN(value) ? match : String.fromCodePoint(value);
    }
    return ENTITIES[code] ?? match;
  });
}

function joinTexts(xml: string): string {
  return decodeEntities([...xml.replace(PHONETIC_PATTERN, '').matchAll(TEXT_PATTERN)].map((match) => match[1]).join(''));
}

function attribute(attributes: string, name: string): string | null {
  return new RegExp(`\\b${name}="([^"]*)"`).exec(attributes)?.[1] ?? null;
}

function columnIndex(reference: string | null, fallback: number): number {
  const letters = reference?.match(/^[A-Z]+/i)?.[0];
  if (!letters) return fallback;
  return [...letters.toUpperCase()].reduce((index, char) => index * 26 + char.charCodeAt(0) - 64, 0) - 1;
}

function cellText(attributes: string, body: string, sharedStrings: string[]): string {
  const type = attribute(attributes, 't');
  if (type === 'inlineStr') return joinTexts(body).trim();
  const value = decodeEntities(VALUE_PATTERN.exec(body)?.[1] ?? '').trim();
  if (type === 's') return (sharedStrings[Number(value)] ?? '').trim();
  if (type === 'b') return value === '1' ? 'TRUE' : 'FALSE';
  return value;
}

function firstSheetName(files: Record<string, Uint8Array>): string | null {
  const sheets = Object.keys(files).filter((name) => /^xl\/worksheets\/[^/]+\.xml$/i.test(name));
  sheets.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  return sheets[0] ?? null;
}

export function readXlsxLenient(buffer: ArrayBuffer): string[][] {
  const files = unzipSync(new Uint8Array(buffer));
  const sheetName = firstSheetName(files);
  if (!sheetName) return [];
  const sharedXml = files['xl/sharedStrings.xml'];
  const sharedStrings = sharedXml ? [...strFromU8(sharedXml).matchAll(SHARED_STRING_PATTERN)].map((match) => joinTexts(match[1])) : [];
  const sheetXml = strFromU8(files[sheetName]);
  return [...sheetXml.matchAll(ROW_PATTERN)].map((rowMatch) => {
    const row: string[] = [];
    for (const cellMatch of (rowMatch[1] ?? '').matchAll(CELL_PATTERN)) {
      const index = columnIndex(attribute(cellMatch[1], 'r'), row.length);
      while (row.length < index) row.push('');
      row[index] = cellText(cellMatch[1], cellMatch[2] ?? '', sharedStrings);
    }
    return row;
  });
}
