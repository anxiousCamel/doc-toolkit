/**
 * Prisma Schema Parser (Generic)
 *
 * Parses any Prisma schema to extract models, enums, relationships, and generate ERDs.
 */

import type { ParserOutput } from '../core/types';

export interface PrismaField {
  name: string; type: string; isArray: boolean; isOptional: boolean;
  isPrimaryKey: boolean; isUnique: boolean; isRelation: boolean;
  defaultValue?: string; relationTo?: string; attributes: string[];
}

export interface PrismaModel { name: string; tableName: string; comment?: string; fields: PrismaField[]; }
export interface PrismaEnum { name: string; values: string[]; }
export interface PrismaRelationship { from: string; to: string; type: 'one-to-many' | 'many-to-one' | 'one-to-one'; fromField: string; toField?: string; }
export interface PrismaSchema { models: PrismaModel[]; enums: PrismaEnum[]; relationships: PrismaRelationship[]; }
export interface PrismaParserOutput extends ParserOutput<PrismaSchema> { source: 'prisma-parser'; }

const PRIMITIVES = ['String', 'Int', 'Float', 'Boolean', 'DateTime', 'Json', 'Bytes', 'Decimal', 'BigInt'];

export function parsePrismaSchema(content: string): PrismaParserOutput {
  const lines = content.split('\n');
  const models: PrismaModel[] = [];
  const enums: PrismaEnum[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = (lines[i] ?? '').trim();
    if (line.startsWith('model ')) { const r = parseBlock(lines, i, 'model'); models.push(r.data as PrismaModel); i = r.next; continue; }
    if (line.startsWith('enum ')) { const r = parseBlock(lines, i, 'enum'); enums.push(r.data as PrismaEnum); i = r.next; continue; }
    i++;
  }
  return { source: 'prisma-parser', generatedAt: new Date().toISOString(), data: { models, enums, relationships: extractRelationships(models) } };
}

function parseBlock(lines: string[], start: number, kind: 'model' | 'enum'): { data: PrismaModel | PrismaEnum; next: number } {
  const first = (lines[start] ?? '').trim();
  const name = first.match(new RegExp(`^${kind}\\s+(\\w+)\\s*\\{`))?.[1] ?? 'Unknown';

  if (kind === 'enum') {
    const values: string[] = [];
    let i = start + 1;
    while (i < lines.length) {
      const line = (lines[i] ?? '').trim();
      if (line === '}') return { data: { name, values }, next: i + 1 };
      if (line && !line.startsWith('//')) values.push(line);
      i++;
    }
    return { data: { name, values }, next: lines.length };
  }

  const fields: PrismaField[] = [];
  let tableName = name.toLowerCase();
  let i = start + 1;
  while (i < lines.length) {
    const line = (lines[i] ?? '').trim();
    if (line === '}') return { data: { name, tableName, fields }, next: i + 1 };
    if (!line || line.startsWith('//') || line.startsWith('@@')) {
      if (line.startsWith('@@map(')) { const m = line.match(/@@map\("([^"]+)"\)/); if (m?.[1]) tableName = m[1]; }
      i++; continue;
    }
    const field = parseField(line);
    if (field) fields.push(field);
    i++;
  }
  return { data: { name, tableName, fields }, next: lines.length };
}

function parseField(line: string): PrismaField | null {
  if (line.startsWith('@@') || !line.includes(' ')) return null;
  const parts = line.split(/\s+/);
  if (parts.length < 2) return null;
  const name = parts[0] ?? '';
  let type = parts[1] ?? '';
  const isArray = type.endsWith('[]'); if (isArray) type = type.slice(0, -2);
  const isOptional = type.endsWith('?'); if (isOptional) type = type.slice(0, -1);
  const attrs = parts.slice(2).join(' ');
  const isPrimaryKey = attrs.includes('@id');
  const isUnique = attrs.includes('@unique');
  const isRelation = type[0] === type[0]?.toUpperCase() && !PRIMITIVES.includes(type) && (attrs.includes('@relation(') || isArray || (isOptional && !attrs.trim()));
  const defaultMatch = attrs.match(/@default\((.+?)\)(?:\s|$)/);
  const relationTo = isRelation ? type : undefined;

  return { name, type, isArray, isOptional, isPrimaryKey, isUnique, isRelation, attributes: [],
    ...(defaultMatch?.[1] ? { defaultValue: defaultMatch[1] } : {}),
    ...(relationTo ? { relationTo } : {}),
  };
}

function extractRelationships(models: PrismaModel[]): PrismaRelationship[] {
  const rels: PrismaRelationship[] = [];
  const seen = new Set<string>();
  for (const model of models) {
    for (const f of model.fields) {
      if (!f.isRelation || !f.relationTo) continue;
      const key = [model.name, f.relationTo].sort().join('::');
      if (seen.has(key)) continue;
      seen.add(key);
      rels.push({ from: f.isArray ? f.relationTo : model.name, to: f.isArray ? model.name : f.relationTo, type: f.isArray ? 'one-to-many' : 'many-to-one', fromField: f.name });
    }
  }
  return rels;
}

export function generateERD(output: PrismaParserOutput): string {
  let mermaid = 'erDiagram\n';
  const cardMap = { 'one-to-many': '||--o{', 'many-to-one': '}o--||', 'one-to-one': '||--||' };
  for (const r of output.data.relationships) mermaid += `    ${r.from} ${cardMap[r.type]} ${r.to} : "${r.fromField}"\n`;
  const typeMap: Record<string, string> = { String: 'string', Int: 'int', Float: 'float', Boolean: 'boolean', DateTime: 'datetime', Json: 'json' };
  for (const m of output.data.models) {
    mermaid += `    ${m.name} {\n`;
    for (const f of m.fields.filter((f) => !f.isRelation)) {
      mermaid += `        ${typeMap[f.type] || f.type.toLowerCase()} ${f.name}${f.isPrimaryKey ? ' PK' : ''}\n`;
    }
    mermaid += `    }\n`;
  }
  return mermaid;
}
