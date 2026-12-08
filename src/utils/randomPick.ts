/** Chọn ngẫu nhiên một chỉ số trong [0, count), khác `exclude` nếu có thể. */
export function randomIndex(count: number, exclude: number | null = null, random: () => number = Math.random): number {
  if (count <= 1) return 0;
  const pool = exclude === null ? count : count - 1;
  const index = Math.floor(random() * pool);
  return exclude !== null && index >= exclude ? index + 1 : index;
}
