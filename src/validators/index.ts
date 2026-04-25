/**
 * Validation Orchestrator
 */

import * as fs from 'fs';
import * as path from 'path';
import { validateMarkdown, type MarkdownValidationResult } from './markdown-validator';
import { validateMermaidDiagrams, type MermaidValidationResult } from './mermaid-validator';
import { validateContent, type ContentValidationResult } from './content-validator';

export interface ValidationResult {
  success: boolean;
  errors: string[];
  warnings: string[];
  filesValidated: number;
}

export function validateDocumentation(docsDir: string): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const files = findMarkdownFiles(docsDir);

  if (files.length === 0) { errors.push('No .md files found'); return { success: false, errors, warnings, filesValidated: 0 }; }

  for (const filepath of files) {
    const rel = path.relative(docsDir, filepath);
    const content = fs.readFileSync(filepath, 'utf-8');

    const md = validateMarkdown(content, rel);
    if (!md.valid) for (const e of md.errors) errors.push(`${rel}: [${e.type}] ${e.message}`);
    for (const w of md.warnings) warnings.push(`${rel}: ${w}`);

    const mermaid = validateMermaidDiagrams(content);
    if (!mermaid.valid) for (const e of mermaid.errors) errors.push(`${rel}: [mermaid:${e.type}] ${e.message}`);

    const ct = validateContent(content, rel);
    if (!ct.valid) for (const e of ct.errors.filter((e) => e.severity === 'error')) errors.push(`${rel}: [${e.type}] ${e.message}`);
    for (const e of ct.errors.filter((e) => e.severity === 'warning')) warnings.push(`${rel}: [${e.type}] ${e.message}`);
  }

  return { success: errors.length === 0, errors, warnings, filesValidated: files.length };
}

function findMarkdownFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== 'node_modules' && entry.name !== '.git') files.push(...findMarkdownFiles(full));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(full);
  }
  return files;
}

export function formatValidationResult(result: ValidationResult): string {
  let out = '\n' + '='.repeat(60) + '\nDOCUMENTATION VALIDATION\n' + '='.repeat(60) + '\n\n';
  out += `Files: ${result.filesValidated}\n`;
  out += result.success ? '✅ All passed!\n' : `❌ ${result.errors.length} error(s)\n`;
  if (result.warnings.length > 0) out += `⚠️  ${result.warnings.length} warning(s)\n`;
  if (result.errors.length > 0) { out += '\nErrors:\n'; for (const e of result.errors) out += `  ${e}\n`; }
  if (result.warnings.length > 0) { out += '\nWarnings:\n'; for (const w of result.warnings.slice(0, 10)) out += `  ${w}\n`; }
  return out;
}

export { validateMarkdown, type MarkdownValidationResult } from './markdown-validator';
export { validateMermaidDiagrams, type MermaidValidationResult } from './mermaid-validator';
export { validateContent, type ContentValidationResult } from './content-validator';
