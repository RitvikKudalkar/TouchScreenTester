// Display headings are sized so they always set on two lines or fewer. The CSS (.display-fit in
// app.css) needs the length of the longer line in the best two-line split of the heading.

/** Characters in the longer line of the most even two-line split at a word boundary. */
export function fitChars(text: string): number {
  const words = text.trim().split(/\s+/);
  if (words.length < 2) return text.length;
  let best = text.length;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ').length;
    const b = words.slice(i).join(' ').length;
    best = Math.min(best, Math.max(a, b));
  }
  return best;
}

/** Inline style for a .display-fit heading. */
export function fitStyle(text: string, fitWidth?: string): string {
  return `--chars: ${fitChars(text)}` + (fitWidth ? `; --fit-width: ${fitWidth}` : '');
}
