import type { Annotation, Candle, Diagram } from '../types/course';

/** Hình minh hoạ vẽ bằng thang giả (35–122) được quy đổi sang vùng giá vàng 5000–7000 khi hiển thị. */
const SCHEMATIC_MIN = 30;
const SCHEMATIC_MAX = 1000;
const GOLD_BASE = 5000;
const GOLD_PER_POINT = 20;

const toGold = (price: number) => GOLD_BASE + (price - SCHEMATIC_MIN) * GOLD_PER_POINT;

function isSchematic(diagram: Diagram): boolean {
  if (diagram.unit === 'R' || diagram.candles.length === 0) return false;
  return diagram.candles.every((candle) => candle.low >= SCHEMATIC_MIN && candle.high < SCHEMATIC_MAX);
}

function scaleCandle(candle: Candle): Candle {
  return { ...candle, open: toGold(candle.open), high: toGold(candle.high), low: toGold(candle.low), close: toGold(candle.close) };
}

function scaleAnnotation(annotation: Annotation): Annotation {
  switch (annotation.kind) {
    case 'zone':
      return { ...annotation, top: toGold(annotation.top), bottom: toGold(annotation.bottom) };
    case 'segment':
      return { ...annotation, fromPrice: toGold(annotation.fromPrice), toPrice: toGold(annotation.toPrice) };
    case 'divider':
    case 'volumeMark':
      return annotation;
    default:
      return { ...annotation, price: toGold(annotation.price) };
  }
}

export function toGoldScale(diagram: Diagram): Diagram {
  if (!isSchematic(diagram)) return diagram;
  return { ...diagram, candles: diagram.candles.map(scaleCandle), annotations: diagram.annotations.map(scaleAnnotation) };
}

export function formatPrice(price: number): string {
  return `[${Math.round(price)}]`;
}

export function formatR(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded > 0 ? '+' : ''}${rounded}R`;
}
