/**
 * Markdown Formatter Utilities
 */

export function heading(text: string, level: number): string {
  if (level < 1 || level > 6) throw new Error(`Invalid heading level: ${level}`);
  return '#'.repeat(level) + ' ' + text + '\n\n';
}

export function codeBlock(code: string, language: string): string {
  return '```' + language + '\n' + code + '\n```\n\n';
}

export function table(headers: string[], rows: string[][]): string {
  const headerRow = '| ' + headers.join(' | ') + ' |';
  const separator = '|' + headers.map(() => '---').join('|') + '|';
  const dataRows = rows.map((row) => '| ' + row.join(' | ') + ' |');
  return [headerRow, separator, ...dataRows].join('\n') + '\n\n';
}

export function list(items: string[], ordered: boolean = false): string {
  return items.map((item, i) => (ordered ? `${i + 1}. ` : '- ') + item).join('\n') + '\n\n';
}

export function link(text: string, url: string): string {
  return `[${text}](${url})`;
}

export function mermaidDiagram(type: string, content: string): string {
  return '```mermaid\n' + type + '\n' + content + '\n```\n\n';
}
