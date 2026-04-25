/**
 * Mermaid Diagram Validator
 */

export interface MermaidValidationError {
  type: 'syntax' | 'structure' | 'empty';
  message: string;
  diagram: string;
  line?: number;
}

export interface MermaidValidationResult {
  valid: boolean;
  errors: MermaidValidationError[];
  diagramCount: number;
}

export function validateMermaidDiagrams(content: string): MermaidValidationResult {
  const errors: MermaidValidationError[] = [];
  const diagrams = extractDiagrams(content);
  for (const d of diagrams) errors.push(...validateDiagram(d));
  return { valid: errors.length === 0, errors, diagramCount: diagrams.length };
}

function extractDiagrams(content: string): Array<{ type: string; content: string; line: number }> {
  const result: Array<{ type: string; content: string; line: number }> = [];
  const lines = content.split('\n');
  let inMermaid = false, buf: string[] = [], start = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = (lines[i] ?? '').trim();
    if (line === '```mermaid') { inMermaid = true; start = i + 1; buf = []; }
    else if (inMermaid && line === '```') {
      const first = buf[0]?.trim() || '';
      let type = 'unknown';
      if (first.startsWith('graph')) type = 'graph';
      else if (first === 'erDiagram') type = 'erDiagram';
      else if (first === 'sequenceDiagram') type = 'sequenceDiagram';
      else if (first.startsWith('flowchart')) type = 'flowchart';
      else if (first.startsWith('stateDiagram')) type = 'stateDiagram';
      result.push({ type, content: buf.join('\n').trim(), line: start });
      inMermaid = false;
    } else if (inMermaid) buf.push(lines[i] ?? '');
  }
  return result;
}

function validateDiagram(d: { type: string; content: string; line: number }): MermaidValidationError[] {
  if (!d.content.trim()) return [{ type: 'empty', message: `Empty diagram at line ${d.line}`, diagram: d.type, line: d.line }];
  if (d.type === 'unknown') return [{ type: 'syntax', message: `Unknown diagram type at line ${d.line}`, diagram: d.type, line: d.line }];
  return [];
}
