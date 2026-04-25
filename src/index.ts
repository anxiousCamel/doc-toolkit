/**
 * doc-toolkit — public API
 */

// Core
export { heading, codeBlock, table, list, link, mermaidDiagram } from './core/markdown-formatter';
export { writeDocument, writeDocuments } from './core/file-writer';
export type * from './core/types';

// Validators
export { validateDocumentation, formatValidationResult, validateMarkdown, validateMermaidDiagrams, validateContent } from './validators';
export type { ValidationResult, MarkdownValidationResult, MermaidValidationResult, ContentValidationResult } from './validators';

// Parsers
export { parsePrismaSchema, generateERD } from './parsers/prisma-parser';
export type { PrismaParserOutput, PrismaSchema, PrismaModel, PrismaField, PrismaEnum, PrismaRelationship } from './parsers/prisma-parser';

// Generators
export { generateArchitectureDocs } from './generators/architecture-generator';
export { generateTechStackDocs } from './generators/tech-stack-generator';
export { generateInfrastructureDocs } from './generators/infrastructure-generator';
export { generateApiReferenceDocs } from './generators/api-reference-generator';
export { generateErrorCodesDocs } from './generators/error-codes-generator';
