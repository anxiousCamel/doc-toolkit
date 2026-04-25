/**
 * Core types for the doc-toolkit
 */

/** Standard parser output format */
export interface ParserOutput<T> {
  source: string;
  generatedAt: string;
  data: T;
}

/** Standard document generator contract */
export type DocGenerator<T> = (input: T) => string;

/** Document metadata */
export interface DocumentMetadata {
  title: string;
  filename: string;
  description: string;
  category: string;
}

/** Generated document */
export interface GeneratedDocument {
  metadata: DocumentMetadata;
  content: string;
}

/** Write result */
export interface WriteResult {
  filepath: string;
  written: boolean;
  reason?: string;
}

// ─── Config types for generic generators ───

/** A technology entry for stack documentation */
export interface TechEntry {
  name: string;
  version: string;
  description: string;
  purpose: string;
}

/** A service/component in the architecture */
export interface ServiceEntry {
  name: string;
  type: 'frontend' | 'backend' | 'database' | 'cache' | 'storage' | 'queue' | 'other';
  tech: string;
  port?: number;
  description: string;
}

/** A dependency link between components */
export interface DependencyLink {
  from: string;
  to: string;
  label?: string;
}

/** An environment variable */
export interface EnvVar {
  name: string;
  description: string;
  example: string;
  required: boolean;
}

/** A CLI script/command */
export interface ScriptEntry {
  command: string;
  description: string;
}

/** A troubleshooting tip */
export interface TroubleshootEntry {
  problem: string;
  solution: string;
}

/** Architecture generator input */
export interface ArchitectureInput {
  projectName: string;
  description: string;
  architectureType: string;
  services: ServiceEntry[];
  dependencies: DependencyLink[];
  layers?: Array<{ name: string; components: string[] }>;
}

/** Tech stack generator input */
export interface TechStackInput {
  projectName: string;
  categories: Array<{
    name: string;
    technologies: TechEntry[];
  }>;
  patterns?: Array<{ name: string; description: string }>;
}

/** Infrastructure generator input */
export interface InfrastructureInput {
  projectName: string;
  services: Array<{ name: string; port: number; description: string }>;
  envFiles: Array<{ filename: string; vars: EnvVar[] }>;
  scripts: ScriptEntry[];
  setupSteps: string[];
  troubleshooting: TroubleshootEntry[];
}

/** API endpoint for api-reference generator */
export interface ApiEndpointEntry {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  description: string;
  parameters?: Array<{ name: string; location: 'path' | 'query' | 'header'; type: string; required: boolean; description: string }>;
  requestBody?: { contentType: string; schema?: string; description: string };
  responses: Array<{ status: number; description: string }>;
}

/** API reference generator input */
export interface ApiReferenceInput {
  projectName: string;
  baseUrl: string;
  authDescription?: string;
  responseFormat?: string;
  resources: Array<{
    name: string;
    description: string;
    endpoints: ApiEndpointEntry[];
  }>;
}

/** Error code entry */
export interface ErrorCodeEntry {
  code: string;
  httpStatus: number;
  message: string;
  context?: string;
}

/** Error codes generator input */
export interface ErrorCodesInput {
  projectName: string;
  responseFormat?: string;
  errors: ErrorCodeEntry[];
}

/** Toolkit configuration */
export interface DocToolkitConfig {
  projectName: string;
  outputDir: string;
  language: 'pt-BR' | 'en-US';
  architecture?: ArchitectureInput;
  techStack?: TechStackInput;
  infrastructure?: InfrastructureInput;
  apiReference?: ApiReferenceInput;
  errorCodes?: ErrorCodesInput;
  parsers?: {
    prisma?: { schemaPath: string };
  };
}
