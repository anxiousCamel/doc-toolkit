/**
 * Markdown Validator — validates syntax and structure.
 */

export interface MarkdownValidationError {
  type: 'heading' | 'code-block' | 'table' | 'link' | 'structure';
  message: string;
  line?: number;
}

export interface MarkdownValidationResult {
  valid: boolean;
  errors: MarkdownValidationError[];
  warnings: string[];
}

export function validateMarkdown(content: string, _filename?: string): MarkdownValidationResult {
  const errors: MarkdownValidationError[] = [];
  const warnings: string[] = [];
  errors.push(...validateHeadings(content), ...validateCodeBlocks(content), ...validateTables(content), ...validateLinks(content), ...validateStructure(content));
  warnings.push(...checkCommonIssues(content));
  return { valid: errors.length === 0, errors, warnings };
}

function validateHeadings(content: string): MarkdownValidationError[] {
  const errors: MarkdownValidationError[] = [];
  const lines = content.split('\n');
  let hasH1 = false, prevLevel = 0;
  for (let i = 0; i < lines.length; i++) {
    const m = (lines[i] ?? '').match(/^(#{1,6})\s+(.+)$/);
    if (m) {
      const level = m[1]!.length;
      if (level === 1) hasH1 = true;
      if (!m[2]?.trim()) errors.push({ type: 'heading', message: `Empty heading at line ${i + 1}`, line: i + 1 });
      if (prevLevel > 0 && level > prevLevel + 1) errors.push({ type: 'heading', message: `Skipped heading level h${prevLevel}→h${level} at line ${i + 1}`, line: i + 1 });
      prevLevel = level;
    }
  }
  if (!hasH1) errors.push({ type: 'heading', message: 'Document must have at least one h1 heading' });
  return errors;
}

function validateCodeBlocks(content: string): MarkdownValidationError[] {
  const errors: MarkdownValidationError[] = [];
  const lines = content.split('\n');
  let open = false, start = 0;
  for (let i = 0; i < lines.length; i++) {
    if ((lines[i] ?? '').startsWith('```')) { if (open) open = false; else { open = true; start = i + 1; } }
  }
  if (open) errors.push({ type: 'code-block', message: `Unclosed code block at line ${start}`, line: start });
  return errors;
}

function validateTables(content: string): MarkdownValidationError[] {
  const errors: MarkdownValidationError[] = [];
  const lines = content.split('\n');
  let inTable = false, expected = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = (lines[i] ?? '').trim();
    if (line.startsWith('|') && line.endsWith('|')) {
      const cols = line.split('|').filter((c) => c.trim()).length;
      if (!inTable) { inTable = true; expected = cols; } else if (cols !== expected) {
        errors.push({ type: 'table', message: `Inconsistent columns at line ${i + 1}: expected ${expected}, got ${cols}`, line: i + 1 });
      }
    } else if (inTable && line !== '' && !line.match(/^\|[\s\-:|]+\|$/)) { inTable = false; }
  }
  return errors;
}

function validateLinks(content: string): MarkdownValidationError[] {
  const errors: MarkdownValidationError[] = [];
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    for (const m of (lines[i] ?? '').matchAll(/\[([^\]]*)\]\(([^)]*)\)/g)) {
      if (!(m[1] ?? '').trim()) errors.push({ type: 'link', message: `Empty link text at line ${i + 1}`, line: i + 1 });
      if (!(m[2] ?? '').trim()) errors.push({ type: 'link', message: `Empty link URL at line ${i + 1}`, line: i + 1 });
    }
  }
  return errors;
}

function validateStructure(content: string): MarkdownValidationError[] {
  const errors: MarkdownValidationError[] = [];
  if (!content.trim()) { errors.push({ type: 'structure', message: 'Document is empty' }); return errors; }
  if (content.length < 100) errors.push({ type: 'structure', message: 'Document too short (<100 chars)' });
  if (!content.match(/^##\s+/m)) errors.push({ type: 'structure', message: 'No h2 sections found' });
  return errors;
}

function checkCommonIssues(content: string): string[] {
  const warnings: string[] = [];
  const trailing = content.split('\n').filter((l) => l !== l.trimEnd()).length;
  if (trailing > 0) warnings.push(`${trailing} lines have trailing whitespace`);
  return warnings;
}
