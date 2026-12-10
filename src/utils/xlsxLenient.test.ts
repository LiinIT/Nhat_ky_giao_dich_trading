import { describe, expect, it } from 'vitest';
import { strToU8, zipSync } from 'fflate';
import { readXlsxLenient } from './xlsxLenient';

function makeXlsx(sheetXml: string, sharedXml?: string): ArrayBuffer {
  const files: Record<string, Uint8Array> = { 'xl/worksheets/sheet1.xml': strToU8(sheetXml) };
  if (sharedXml) files['xl/sharedStrings.xml'] = strToU8(sharedXml);
  return zipSync(files).slice().buffer;
}

describe('readXlsxLenient', () => {
  it('reads shared, inline and numeric cells keeping column positions', () => {
    const sheet = `<worksheet><sheetData>
      <row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="inlineStr"><is><t>Lệnh &amp; giá</t></is></c></row>
      <row r="2"><c r="A2"><v>3784.71</v></c><c r="B2"/><c r="C2" t="s"><v>1</v></c></row>
    </sheetData></worksheet>`;
    const shared = '<sst><si><t>Positions</t></si><si><r><t>sell</t></r><r><t> 0.1</t></r></si></sst>';
    expect(readXlsxLenient(makeXlsx(sheet, shared))).toEqual([
      ['Positions', '', 'Lệnh & giá'],
      ['3784.71', '', 'sell 0.1'],
    ]);
  });

  it('tolerates namespace prefixes and text the strict parser rejects', () => {
    const sheet = '<x:worksheet><x:sheetData><x:row><x:c t="inlineStr"><x:is><x:t>a < 1</x:t></x:is></x:c><x:c><x:v>2</x:v></x:c></x:row></x:sheetData></x:worksheet>';
    expect(readXlsxLenient(makeXlsx(sheet))).toEqual([['a < 1', '2']]);
  });
});
