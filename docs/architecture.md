# Arquitetura — doc-toolkit

Toolkit CLI e biblioteca TypeScript para geração e validação automatizada de documentação técnica de projetos.

## Tipo de Arquitetura

**Monolito**

## Diagrama de Containers

Visão geral dos serviços e suas conexões:

```mermaid
graph TD
    CLI["CLI\nTypeScript/tsx"]
    Generators["Generators\nTypeScript"]
    Validators["Validators\nTypeScript"]
    Parsers["Parsers\nTypeScript"]
    Core["Core\nTypeScript"]
    CLI -->|imports| Generators
    CLI -->|imports| Validators
    CLI -->|imports| Parsers
    CLI -->|imports| Core
    Generators -->|uses| Core
    Validators -->|uses| Core

```

## Camadas

### Entry Point

- cli.ts
- index.ts

### Core

- types.ts
- markdown-formatter.ts
- file-writer.ts

### Generators

- architecture-generator.ts
- tech-stack-generator.ts
- infrastructure-generator.ts
- api-reference-generator.ts
- error-codes-generator.ts

### Validators

- markdown-validator.ts
- mermaid-validator.ts
- content-validator.ts

### Parsers

- prisma-parser.ts

## Serviços

| Serviço | Tecnologia | Tipo | Porta | Descrição |
|---|---|---|---|---|
| CLI | TypeScript/tsx | backend | 0 | Interface de linha de comando (init, generate, validate) |
| Generators | TypeScript | backend | 0 | Módulos que geram Markdown a partir de config tipada |
| Validators | TypeScript | backend | 0 | Módulos que validam sintaxe e qualidade de docs |
| Parsers | TypeScript | backend | 0 | Extração de dados do código-fonte (Prisma) |
| Core | TypeScript | backend | 0 | Tipos, formatação Markdown e escrita de arquivos |

