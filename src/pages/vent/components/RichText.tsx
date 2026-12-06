import { TEXT_COLORS } from '../../../constants/vent';
import type { RichNode } from '../../../types/vent';
import { parseRichText } from '../../../utils/richText';

const COLOR_CLASS = Object.fromEntries(TEXT_COLORS.map((color) => [color.tag, color.textClass]));

function renderNodes(nodes: RichNode[]) {
  return nodes.map((node, index) => {
    if (typeof node === 'string') return node;
    const children = renderNodes(node.children);
    if (node.tag === 'b') return <strong key={index}>{children}</strong>;
    if (node.tag === 'i') return <em key={index}>{children}</em>;
    return (
      <span key={index} className={COLOR_CLASS[node.tag]}>
        {children}
      </span>
    );
  });
}

export function RichText({ content, className = '' }: { content: string; className?: string }) {
  return <p className={`whitespace-pre-wrap break-words text-sm leading-relaxed ${className}`}>{renderNodes(parseRichText(content))}</p>;
}
