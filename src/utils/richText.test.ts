import { describe, expect, it } from 'vitest';
import schemaSql from '../../supabase/schema.sql?raw';
import { EMOJI_GROUPS } from '../constants/vent';
import { insertText, parseRichText, RICH_TAGS, stripRichText, wrapSelection } from './richText';

describe('rich text', () => {
  it('parses nested formatting tags', () => {
    expect(parseRichText('Hôm nay [red]thua [b]đậm[/b][/red] quá')).toEqual([
      'Hôm nay ',
      { tag: 'red', children: ['thua ', { tag: 'b', children: ['đậm'] }] },
      ' quá',
    ]);
  });

  it('keeps unknown or unmatched closing tags as plain text', () => {
    expect(parseRichText('a [/b] [x]c[/x]')).toEqual(['a ', '[/b]', ' [x]c[/x]']);
  });

  it('applies an unclosed tag to the end of the text', () => {
    expect(parseRichText('[i]chưa đóng')).toEqual([{ tag: 'i', children: ['chưa đóng'] }]);
  });

  it('strips tags so filters see the real words', () => {
    expect(stripRichText('za[b][/b]lo [green]ok[/green]')).toBe('zalo ok');
  });

  it('wraps the selection and keeps it selected', () => {
    expect(wrapSelection('thua đậm', 5, 8, 'red')).toEqual({ value: 'thua [red]đậm[/red]', selectionStart: 10, selectionEnd: 13 });
  });

  it('puts the cursor between tags when nothing is selected', () => {
    expect(wrapSelection('ab', 1, 1, 'b')).toEqual({ value: 'a[b][/b]b', selectionStart: 4, selectionEnd: 4 });
  });

  it('inserts text at the cursor, replacing the selection', () => {
    expect(insertText('hôm nay buồn', 8, 12, '😢')).toEqual({ value: 'hôm nay 😢', selectionStart: 10, selectionEnd: 10 });
  });

  it('keeps the SQL blacklist tag stripper in sync with RICH_TAGS', () => {
    const sqlTags = schemaSql.match(/\\\[\/\?\(([a-z|]+)\)\\\]/)?.[1].split('|');
    expect(sqlTags).toEqual(RICH_TAGS);
  });

  it('has no duplicated emoji inside an emoji group (they are React keys)', () => {
    const duplicated = EMOJI_GROUPS.filter((group) => new Set(group.emojis).size !== group.emojis.length).map((group) => group.label);
    expect(duplicated).toEqual([]);
  });
});
