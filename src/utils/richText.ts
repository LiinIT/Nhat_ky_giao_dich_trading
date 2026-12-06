import { TEXT_COLORS } from '../constants/vent';
import type { RichNode, RichTag } from '../types/vent';

export const RICH_TAGS: RichTag[] = ['b', 'i', ...TEXT_COLORS.map((color) => color.tag)];
const TAG_PATTERN = new RegExp(`\\[(/?)(${RICH_TAGS.join('|')})\\]`, 'g');

interface RichElement {
  tag: RichTag | 'root';
  children: RichNode[];
}

export interface TextEdit {
  value: string;
  selectionStart: number;
  selectionEnd: number;
}

export function parseRichText(text: string): RichNode[] {
  const root: RichElement = { tag: 'root', children: [] };
  const stack: RichElement[] = [root];
  const pushText = (chunk: string) => chunk && stack[stack.length - 1].children.push(chunk);
  let cursor = 0;

  for (const match of text.matchAll(TAG_PATTERN)) {
    const [raw, slash, tag] = match;
    pushText(text.slice(cursor, match.index));
    const top = stack[stack.length - 1];
    if (!slash) {
      const element = { tag: tag as RichTag, children: [] as RichNode[] };
      top.children.push(element);
      stack.push(element);
    } else if (stack.length > 1 && top.tag === tag) {
      stack.pop();
    } else {
      pushText(raw);
    }
    cursor = match.index + raw.length;
  }
  pushText(text.slice(cursor));
  return root.children;
}

export function stripRichText(text: string): string {
  return text.replace(TAG_PATTERN, '');
}

export function wrapSelection(value: string, start: number, end: number, tag: RichTag): TextEdit {
  const open = `[${tag}]`;
  const close = `[/${tag}]`;
  return {
    value: `${value.slice(0, start)}${open}${value.slice(start, end)}${close}${value.slice(end)}`,
    selectionStart: start + open.length,
    selectionEnd: end + open.length,
  };
}

export function insertText(value: string, start: number, end: number, text: string): TextEdit {
  const cursor = start + text.length;
  return { value: `${value.slice(0, start)}${text}${value.slice(end)}`, selectionStart: cursor, selectionEnd: cursor };
}
