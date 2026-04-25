/**
 * File Writer — writes docs with change detection via hash.
 */

import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import type { WriteResult } from './types';

export interface WriteOptions {
  outputDir: string;
  filename: string;
  content: string;
  skipIfUnchanged?: boolean;
}

export function writeDocument(options: WriteOptions): WriteResult {
  const { outputDir, filename, content, skipIfUnchanged = true } = options;
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

  const filepath = path.join(outputDir, filename);
  if (skipIfUnchanged && fs.existsSync(filepath)) {
    const oldHash = crypto.createHash('sha256').update(fs.readFileSync(filepath, 'utf-8')).digest('hex');
    const newHash = crypto.createHash('sha256').update(content).digest('hex');
    if (oldHash === newHash) return { filepath, written: false, reason: 'Content unchanged' };
  }

  fs.writeFileSync(filepath, content, 'utf-8');
  return { filepath, written: true };
}

export function writeDocuments(docs: Array<{ filename: string; content: string }>, outputDir: string): WriteResult[] {
  return docs.map((d) => writeDocument({ outputDir, filename: d.filename, content: d.content }));
}
