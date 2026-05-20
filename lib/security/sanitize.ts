/** Strip angle-bracket tags and collapse whitespace (marketing/contact text). */
export function sanitizePlainText(input: string, maxLen: number): string {
  const stripped = input
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (stripped.length <= maxLen) {
    return stripped;
  }
  return stripped.slice(0, maxLen);
}
