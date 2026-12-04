/** CSS background for an image URL, with a fallback when it is missing or fails */
export function imageBackground(src: string | null | undefined, fallback: string): string {
  return src ? `url("${src}") center / cover no-repeat, ${fallback}` : fallback;
}
