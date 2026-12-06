export function lessonImageUrl(image: string): string {
  return `${import.meta.env.BASE_URL}lessons/${image}`;
}
