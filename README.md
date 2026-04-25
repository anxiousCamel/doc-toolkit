# doc-toolkit

Toolkit para geração e validação automatizada de documentação técnica de projetos.

## O que é

O doc-toolkit é uma ferramenta CLI e biblioteca TypeScript que automatiza a criação e validação de documentação técnica. Em vez de escrever docs manualmente, você define a configuração do seu projeto (serviços, stack, endpoints, variáveis de ambiente) em um arquivo tipado e o toolkit gera Markdown consistente com diagramas Mermaid, tabelas e estrutura padronizada. Ele também valida docs existentes, detectando problemas como headings fora de ordem, code blocks não fechados, diagramas Mermaid inválidos e placeholders esquecidos (TODO, FIXME).

## Quick Start

```bash
npm install
npx tsx src/cli.ts init       # cria doc-toolkit.config.ts
# edite o config com os dados do seu projeto
npx tsx src/cli.ts generate   # gera os docs
npx tsx src/cli.ts validate   # valida os docs
```

## Tutorial: Como usar o doc-toolkit no seu projeto

Este projeto usa o próprio doc-toolkit para gerar sua documentação. Abaixo está o passo a passo — simples de replicar em qualquer projeto.

### Passo 1 — Instalar dependências

```bash
npm install
```

### Passo 2 — Criar o arquivo de configuração

```bash
npx tsx src/cli.ts init
```

Isso cria o arquivo `doc-toolkit.config.ts` na raiz do projeto já preenchido com um template de exemplo. Você não precisa criar nada do zero.

### Passo 3 — Editar o config com os dados do seu projeto

Abra `doc-toolkit.config.ts` e troque os valores de exemplo pelos dados reais do seu projeto. O template já vem com a estrutura completa — basta substituir. Cada seção é opcional: só gera o doc se a seção estiver presente.

#### Campos raiz

```typescript
const config: DocToolkitConfig = {
  projectName: 'meu-projeto',       // Nome do projeto (aparece nos títulos dos docs)
  outputDir: 'docs',                // Pasta onde os docs serão gerados
  language: 'pt-BR',                // 'pt-BR' ou 'en-US'
  // ... seções opcionais abaixo
};
```

#### architecture (gera `architecture.md`)

Descreve os serviços, como se conectam e as camadas do projeto.

```typescript
architecture: {
  projectName: 'meu-projeto',
  description: 'Sistema de gestão de pedidos online',
  architectureType: 'Monolito',     // 'Monolito', 'Monorepo', 'Microservices', etc.

  // Lista de serviços/componentes do sistema
  services: [
    {
      name: 'API',                  // Nome do serviço
      type: 'backend',             // 'frontend' | 'backend' | 'database' | 'cache' | 'storage' | 'queue' | 'other'
      tech: 'Express',             // Tecnologia principal
      port: 4000,                  // Porta (opcional)
      description: 'REST API',    // O que faz
    },
    { name: 'Web', type: 'frontend', tech: 'Next.js', port: 3000, description: 'Interface do usuário' },
    { name: 'PostgreSQL', type: 'database', tech: 'PostgreSQL 16', port: 5432, description: 'Banco de dados' },
  ],

  // Como os serviços se conectam
  dependencies: [
    {
      from: 'Web',                 // Serviço de origem
      to: 'API',                   // Serviço de destino
      label: 'HTTP',              // Tipo de conexão (opcional)
    },
    { from: 'API', to: 'PostgreSQL', label: 'Prisma' },
  ],

  // Camadas lógicas do projeto (opcional)
  layers: [
    {
      name: 'Apresentação',        // Nome da camada
      components: ['pages/', 'components/'],  // Arquivos/pastas que pertencem
    },
    { name: 'Negócio', components: ['services/', 'use-cases/'] },
    { name: 'Dados', components: ['repositories/', 'prisma/'] },
  ],
},
```

#### techStack (gera `tech-stack.md`)

Lista as tecnologias usadas, organizadas por categoria.

```typescript
techStack: {
  projectName: 'meu-projeto',

  // Categorias de tecnologia
  categories: [
    {
      name: 'Backend',             // Nome da categoria
      technologies: [
        {
          name: 'Express',         // Nome da tecnologia
          version: '4.x',         // Versão
          description: 'Web framework minimalista',  // O que é
          purpose: 'HTTP server',  // Pra que serve no projeto
        },
        { name: 'Prisma', version: '5.x', description: 'ORM TypeScript', purpose: 'Acesso ao banco' },
      ],
    },
    {
      name: 'Frontend',
      technologies: [
        { name: 'Next.js', version: '14.x', description: 'React framework', purpose: 'SSR e routing' },
      ],
    },
  ],

  // Padrões arquiteturais usados (opcional)
  patterns: [
    {
      name: 'Repository Pattern',
      description: 'Abstração de acesso a dados',
    },
  ],
},
```

#### infrastructure (gera `infrastructure.md`)

Documenta setup, scripts, variáveis de ambiente e troubleshooting.

```typescript
infrastructure: {
  projectName: 'meu-projeto',

  // Serviços com suas portas
  services: [
    { name: 'API', port: 4000, description: 'Backend REST' },
    { name: 'Web', port: 3000, description: 'Frontend Next.js' },
    { name: 'Redis', port: 6379, description: 'Cache e filas' },
  ],

  // Arquivos de variáveis de ambiente
  envFiles: [
    {
      filename: '.env',
      vars: [
        {
          name: 'DATABASE_URL',
          description: 'Connection string do PostgreSQL',
          example: 'postgresql://user:pass@localhost:5432/mydb',
          required: true,
        },
        { name: 'JWT_SECRET', description: 'Secret para tokens', example: 'minha-chave-secreta', required: true },
        { name: 'NODE_ENV', description: 'Ambiente', example: 'development', required: false },
      ],
    },
  ],

  // Comandos disponíveis
  scripts: [
    { command: 'npm run dev', description: 'Inicia em modo desenvolvimento' },
    { command: 'npm run build', description: 'Compila para produção' },
    { command: 'npm test', description: 'Roda testes' },
    { command: 'npx prisma migrate dev', description: 'Aplica migrations' },
  ],

  // Passos de setup (em ordem)
  setupSteps: [
    'Clonar o repositório',
    'npm install',
    'Copiar .env.example para .env e preencher',
    'npx prisma migrate dev',
    'npm run dev',
  ],

  // Problemas comuns e soluções
  troubleshooting: [
    {
      problem: 'Erro de conexão com banco',
      solution: 'Verificar DATABASE_URL no .env e se o PostgreSQL está rodando',
    },
    { problem: 'Porta já em uso', solution: 'Matar o processo ou trocar a porta no .env' },
  ],
},
```

#### apiReference (gera `api-reference.md`)

Documenta os endpoints da API.

```typescript
apiReference: {
  projectName: 'meu-projeto',
  baseUrl: 'http://localhost:4000/api/v1',
  authDescription: 'Bearer token JWT no header Authorization',  // (opcional)
  responseFormat: 'JSON',  // (opcional)

  // Recursos agrupados
  resources: [
    {
      name: 'Users',
      description: 'Gerenciamento de usuários',
      endpoints: [
        {
          method: 'POST',          // 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
          path: '/users',
          description: 'Cria um novo usuário',

          // Parâmetros (opcional)
          parameters: [
            {
              name: 'role',
              location: 'query',   // 'path' | 'query' | 'header'
              type: 'string',
              required: false,
              description: 'Filtrar por role',
            },
          ],

          // Body da requisição (opcional)
          requestBody: {
            contentType: 'application/json',
            schema: '{ email: string, name: string, password: string }',  // (opcional)
            description: 'Dados do novo usuário',
          },

          // Respostas possíveis
          responses: [
            { status: 201, description: 'Usuário criado com sucesso' },
            { status: 409, description: 'Email já existe' },
            { status: 422, description: 'Dados inválidos' },
          ],
        },
        {
          method: 'GET',
          path: '/users/:id',
          description: 'Retorna um usuário por ID',
          parameters: [
            { name: 'id', location: 'path', type: 'uuid', required: true, description: 'ID do usuário' },
          ],
          responses: [
            { status: 200, description: 'Usuário encontrado' },
            { status: 404, description: 'Usuário não encontrado' },
          ],
        },
      ],
    },
  ],
},
```

#### errorCodes (gera `error-codes.md`)

Documenta os códigos de erro da aplicação.

```typescript
errorCodes: {
  projectName: 'meu-projeto',
  responseFormat: '{ error: { code, message } }',  // (opcional)

  errors: [
    {
      code: 'USER_NOT_FOUND',      // Código único do erro
      httpStatus: 404,             // Status HTTP
      message: 'Usuário não encontrado',
      context: 'GET /users/:id',   // Onde ocorre (opcional)
    },
    { code: 'EMAIL_ALREADY_EXISTS', httpStatus: 409, message: 'Email já cadastrado' },
    { code: 'INVALID_TOKEN', httpStatus: 401, message: 'Token inválido ou expirado' },
    { code: 'INTERNAL_ERROR', httpStatus: 500, message: 'Erro interno do servidor' },
  ],
},
```

#### parsers.prisma (gera `data-model.md`)

Gera um diagrama ERD Mermaid a partir do schema Prisma.

```typescript
parsers: {
  prisma: {
    schemaPath: 'prisma/schema.prisma',  // Caminho relativo ao schema
  },
},
```

O parser lê o schema, extrai modelos, campos, enums e relacionamentos, e gera um `erDiagram` Mermaid automaticamente.

### Passo 4 — Gerar a documentação

```bash
npx tsx src/cli.ts generate
```

Saída esperada:

```
Generating docs for: meu-projeto
Output: /caminho/do/projeto/docs

📐 Generating architecture...
🔧 Generating tech stack...
🏗️  Generating infrastructure...

✅ Done! 3 written, 0 unchanged.
```

Os arquivos são gerados em `docs/`:

| Seção no config | Arquivo gerado |
|-----------------|---------------|
| `architecture` | `docs/architecture.md` |
| `techStack` | `docs/tech-stack.md` |
| `infrastructure` | `docs/infrastructure.md` |
| `errorCodes` | `docs/error-codes.md` |
| `apiReference` | `docs/api-reference.md` |
| `parsers.prisma` | `docs/data-model.md` |

### Passo 5 — Validar a documentação

```bash
npx tsx src/cli.ts validate
```

O validador verifica headings, code blocks, tabelas, links, diagramas Mermaid e placeholders (TODO, FIXME).

### Passo 6 — Regenerar quando necessário

Sempre que alterar o config, basta rodar novamente:

```bash
npx tsx src/cli.ts generate
```

O file writer detecta mudanças via hash — só sobrescreve arquivos que realmente mudaram.

## Uso avançado: Skill + IA + Toolkit

O doc-toolkit funciona ainda melhor quando combinado com uma skill de IA (Kiro, Claude, Cursor, etc.). A skill ensina a IA como documentar projetos, e o toolkit gera e valida os docs. Juntos, o fluxo fica:

```
IA lê a skill → entende o padrão → preenche o config → toolkit gera os docs → toolkit valida
```

### Como funciona na prática

1. Copie a pasta `skill/doc-projec/` para o seu projeto (ou para `~/.kiro/skills/` se quiser global)

2. Na conversa com a IA, peça para documentar o projeto. A skill já ensina a IA a:
   - Fazer as perguntas certas (stack, arquitetura, banco, endpoints)
   - Gerar diagramas Mermaid corretos (C4, ERD, sequenceDiagram, stateDiagram)
   - Preencher o `doc-toolkit.config.ts` com os dados reais
   - Seguir o checklist de qualidade (sem placeholders, links relativos, idioma consistente)

3. A IA preenche o config e roda o toolkit:
   ```bash
   npx tsx src/cli.ts generate
   npx tsx src/cli.ts validate
   ```

4. Se a validação apontar erros, a IA corrige e regenera

### Arquivos da skill

```
skill/doc-projec/
  SKILL.md                  ← Regras e fluxo principal (a IA lê isso)
  mermaid-patterns.md       ← Referência de sintaxe Mermaid (C4, ERD, sequence, state, flowchart)
  doc-toolkit-config.md     ← Referência de como preencher o config
```

- `SKILL.md` — define o fluxo (coletar contexto → gerar → validar), as regras de cada tipo de doc (README, architecture, flows, conventions, contributing, ADRs) e o checklist de qualidade
- `mermaid-patterns.md` — exemplos prontos de cada tipo de diagrama com sintaxe correta
- `doc-toolkit-config.md` — referência completa do `DocToolkitConfig` com todos os campos

### Exemplo de prompt para a IA

> "Documente este projeto seguindo a skill doc-project. Preencha o doc-toolkit.config.ts com os dados reais e gere os docs."

A IA vai:
1. Ler o código-fonte para entender a stack e arquitetura
2. Preencher o config com os dados extraídos
3. Rodar `generate` e `validate`
4. Entregar os docs prontos

### Sem IA — funciona igual

Se preferir não usar IA, o fluxo manual é o mesmo:

```bash
npx tsx src/cli.ts init       # gera template com exemplos
# edite o config manualmente
npx tsx src/cli.ts generate   # gera os docs
npx tsx src/cli.ts validate   # valida
```

A skill serve como guia de referência para saber o que documentar e como.

## Generators

Todos os generators são genéricos — recebem dados via config, não têm conteúdo hardcoded.

| Generator | Arquivo gerado | O que faz |
|-----------|---------------|-----------|
| Architecture | `architecture.md` | Diagrama de containers, serviços, camadas, dependências |
| Tech Stack | `tech-stack.md` | Tabelas de tecnologias por categoria, padrões arquiteturais |
| Infrastructure | `infrastructure.md` | Portas, env vars, scripts, setup, troubleshooting |
| API Reference | `api-reference.md` | Endpoints por recurso com params, body, responses |
| Error Codes | `error-codes.md` | Tabela de erros, agrupados por HTTP status |
| Data Model | `data-model.md` | ERD Mermaid gerado do schema Prisma |

## Validators

- **markdown-validator**: headings, code blocks, tabelas, links, estrutura
- **mermaid-validator**: erDiagram, graph, flowchart, sequenceDiagram, stateDiagram
- **content-validator**: placeholders, conteúdo mínimo, título, seções

## Estrutura

```
src/
  cli.ts                          ← CLI (validate, generate, init)
  index.ts                        ← Public API
  core/
    types.ts                      ← Tipos (config, inputs dos generators)
    markdown-formatter.ts         ← heading, table, codeBlock, mermaidDiagram
    file-writer.ts                ← Escrita com hash check
  generators/
    architecture-generator.ts     ← Diagrama de containers + serviços
    tech-stack-generator.ts       ← Tabelas de tecnologias
    infrastructure-generator.ts   ← Env vars, scripts, setup
    api-reference-generator.ts    ← Endpoints por recurso
    error-codes-generator.ts      ← Códigos de erro agrupados
  validators/
    markdown-validator.ts
    mermaid-validator.ts
    content-validator.ts
  parsers/
    prisma-parser.ts              ← Parser + ERD generator
docs/                             ← Documentação gerada pelo próprio toolkit
  architecture.md
  tech-stack.md
  infrastructure.md
  error-codes.md
```
