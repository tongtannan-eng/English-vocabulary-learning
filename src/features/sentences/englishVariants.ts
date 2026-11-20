/** One Chinese meaning may map to several English lines, separated by newlines. */
export function splitEnglishVariants(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
}

export function normalizeEnglishVariants(text: string): string {
  return splitEnglishVariants(text).join('\n')
}