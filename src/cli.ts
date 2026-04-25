#!/usr/bin/env node
/**
 * doc-toolkit CLI
 *
 * Usage:
 *   doc-toolkit validate [dir]    Validate docs
 *   doc-toolkit generate          Generate docs from config
 *   doc-toolkit init              Create starter config
 */

import * as path from 'path';
import * as fs from 'fs';
import { validateDocumentation, formatValidationResult } from './validators';
import { writeDocument } from './core/file-writer';
import { generateArchitectureDocs } from './generators/architecture-generator';
import { generateTechStackDocs } from './generators/tech-stack-generator';
import { generateInfrastructureDocs } from './generators/infrastructure-generator';
import { generateApiReferenceDocs } from './generators/api-reference-generator';
import { generateErrorCodesDocs } from './generators/error-codes-generator';
import { parsePrismaSchema, generateERD } from './parsers/prisma-parser';
import { heading, mermaidDiagram } from './core/markdown-formatter';
import type { DocToolkitConfig } from './core/types';

const args = process.argv.slice(2);
const command = args[0];

function printUsage() {
  console.log(`
doc-toolkit — Documentation generation and validation toolkit

Commands:
  validate [dir]   Validate .md files (default: docs/)
  generate         Generate docs from doc-toolkit.config.ts
  init             Create starter config file
  help             Show this message
`);
}

function runValidate() {
  const dir = path.resolve(process.cwd(), args[1] || 'docs');
  console.log(`Validating: ${dir}\n`);
  const result = validateDocumentation(dir);
  console.log(formatValidationResult(result));
  if (!result.success) process.exit(1);
}

async function runGenerate() {
  const configPath = path.resolve(process.cwd(), 'doc-toolkit.config.ts');
  if (!fs.existsSync(configPath)) {
    console.error('Config not found. Run: doc-toolkit init');
    process.exit(1);
  }

  // Dynamic import of config (file:// URL required on Windows)
  const configUrl = new URL(`file://${configPath}`).href;
  const configModule = await import(configUrl);
  const config: DocToolkitConfig = configModule.default;
  const outputDir = path.resolve(process.cwd(), config.outputDir || 'docs');
  const results: Array<{ file: string; written: boolean }> = [];

  console.log(`\nGenerating docs for: ${config.projectName}`);
  console.log(`Output: ${outputDir}\n`);

  // Architecture
  if (config.architecture) {
    console.log('📐 Generating architecture...');
    const content = generateArchitectureDocs(config.architecture);
    const r = writeDocument({ outputDir, filename: 'architecture.md', content });
    results.push({ file: 'architecture.md', written: r.written });
  }

  // Tech Stack
  if (config.techStack) {
    console.log('🔧 Generating tech stack...');
    const content = generateTechStackDocs(config.techStack);
    const r = writeDocument({ outputDir, filename: 'tech-stack.md', content });
    results.push({ file: 'tech-stack.md', written: r.written });
  }

  // Infrastructure
  if (config.infrastructure) {
    console.log('🏗️  Generating infrastructure...');
    const content = generateInfrastructureDocs(config.infrastructure);
    const r = writeDocument({ outputDir, filename: 'infrastructure.md', content });
    results.push({ file: 'infrastructure.md', written: r.written });
  }

  // API Reference
  if (config.apiReference) {
    console.log('📡 Generating API reference...');
    const content = generateApiReferenceDocs(config.apiReference);
    const r = writeDocument({ outputDir, filename: 'api-reference.md', content });
    results.push({ file: 'api-reference.md', written: r.written });
  }

  // Error Codes
  if (config.errorCodes) {
    console.log('❌ Generating error codes...');
    const content = generateErrorCodesDocs(config.errorCodes);
    const r = writeDocument({ outputDir, filename: 'error-codes.md', content });
    results.push({ file: 'error-codes.md', written: r.written });
  }

  // Prisma data model
  if (config.parsers?.prisma) {
    console.log('💾 Generating data model from Prisma...');
    const schemaPath = path.resolve(process.cwd(), config.parsers.prisma.schemaPath);
    if (fs.existsSync(schemaPath)) {
      const schema = parsePrismaSchema(fs.readFileSync(schemaPath, 'utf-8'));
      const erd = generateERD(schema);
      let content = heading(`Modelo de Dados — ${config.projectName}`, 1);
      content += `**${schema.data.models.length} modelos**, **${schema.data.enums.length} enums**\n\n`;
      content += heading('Diagrama ER', 2);
      content += mermaidDiagram('erDiagram', erd.replace('erDiagram\n', ''));
      const r = writeDocument({ outputDir, filename: 'data-model.md', content });
      results.push({ file: 'data-model.md', written: r.written });
    } else {
      console.warn(`  ⚠️ Schema not found: ${schemaPath}`);
    }
  }

  // Summary
  const written = results.filter((r) => r.written).length;
  console.log(`\n✅ Done! ${written} written, ${results.length - written} unchanged.`);

  // Validate
  console.log('\nValidating generated docs...');
  const validation = validateDocumentation(outputDir);
  console.log(formatValidationResult(validation));
}

function runInit() {
  const configPath = path.resolve(process.cwd(), 'doc-toolkit.config.ts');
  if (fs.existsSync(configPath)) { console.log('Config already exists.'); return; }

  const template = `import type { DocToolkitConfig } from './src/core/types';

const config: DocToolkitConfig = {
  projectName: 'My Project',
  outputDir: 'docs',
  language: 'pt-BR',

  architecture: {
    projectName: 'My Project',
    description: 'Descrição do projeto.',
    architectureType: 'Monolito / Monorepo / Microservices',
    services: [
      { name: 'API', type: 'backend', tech: 'Express', port: 4000, description: 'REST API' },
      { name: 'Web', type: 'frontend', tech: 'Next.js', port: 3000, description: 'Frontend' },
      { name: 'PostgreSQL', type: 'database', tech: 'PostgreSQL 16', port: 5432, description: 'Banco de dados' },
    ],
    dependencies: [
      { from: 'Web', to: 'API', label: 'HTTP' },
      { from: 'API', to: 'PostgreSQL', label: 'Prisma' },
    ],
  },

  techStack: {
    projectName: 'My Project',
    categories: [
      {
        name: 'Backend',
        technologies: [
          { name: 'Express', version: '4.x', description: 'Web framework', purpose: 'HTTP server' },
        ],
      },
      {
        name: 'Frontend',
        technologies: [
          { name: 'Next.js', version: '14.x', description: 'React framework', purpose: 'SSR, routing' },
        ],
      },
    ],
  },

  infrastructure: {
    projectName: 'My Project',
    services: [
      { name: 'API', port: 4000, description: 'Backend' },
      { name: 'Web', port: 3000, description: 'Frontend' },
    ],
    envFiles: [
      {
        filename: '.env',
        vars: [
          { name: 'DATABASE_URL', description: 'Connection string', example: 'postgresql://...', required: true },
        ],
      },
    ],
    scripts: [
      { command: 'npm run dev', description: 'Start dev server' },
      { command: 'npm run build', description: 'Production build' },
    ],
    setupSteps: ['Clone repo', 'npm install', 'Copy .env.example to .env', 'npm run dev'],
    troubleshooting: [
      { problem: 'Port already in use', solution: 'Kill the process or change the port in .env' },
    ],
  },

  // apiReference: { ... },
  // errorCodes: { ... },
  // parsers: { prisma: { schemaPath: 'prisma/schema.prisma' } },
};

export default config;
`;

  fs.writeFileSync(configPath, template, 'utf-8');
  console.log('Created: doc-toolkit.config.ts');
  console.log('Edit it to match your project, then run: npx tsx src/cli.ts generate');
}

switch (command) {
  case 'validate': runValidate(); break;
  case 'generate': runGenerate(); break;
  case 'init': runInit(); break;
  case 'help': case '--help': case '-h': case undefined: printUsage(); break;
  default: console.error(`Unknown: ${command}`); printUsage(); process.exit(1);
}
