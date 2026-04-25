/**
 * Content Validator — checks for real content vs placeholders.
 */

export interface ContentValidationError {
  type: 'empty' | 'missing-title' | 'missing-sections' | 'placeholder' | 'insufficient-data';
  message: string;
  severity: 'error' | 'warning';
}

export interface ContentValidationResult {
  valid: boolean;
  errors: ContentValidationError[];
  stats: { wordCount: number; headingCount: number; sectionCount: number };
}

export function validateContent(content: string, _filename?: string): ContentValidationResult {
  const errors: ContentValidationError[] = [];
  const lines = content.split('\n');
  const withoutCode = content.replace(/```[\s\S]*?```/g, '');
  const wordCount = (withoutCode.match(/\b\w+\b/g) || []).length;
  const headingCount = (content.match(/^#{1,6}\s+/gm) || []).length;
  const sectionCount = (content.match(/^##\s+/gm) || []).length;
  const stats = { wordCount, headingCount, sectionCount };

  if (!content.trim()) { errors.push({ type: 'empty', message: 'Document is empty', severity: 'error' }); return { valid: false, errors, stats }; }
  if (!content.match(/^#\s+.+$/m)) errors.push({ type: 'missing-title', message: 'Missing h1 title', severity: 'error' });
  if (sectionCount === 0) errors.push({ type: 'missing-sections', message: 'No h2 sections', severity: 'error' });
  if (wordCount < 50) errors.push({ type: 'insufficient-data', message: `Only ${wordCount} words (min 50)`, severity: 'error' });

  for (const p of ['TODO', 'FIXME', 'PLACEHOLDER', 'Coming soon']) {
    if (content.includes(p)) errors.push({ type: 'placeholder', message: `Contains "${p}"`, severity: 'warning' });
  }

  return { valid: errors.filter((e) => e.severity === 'error').length === 0, errors, stats };
}
