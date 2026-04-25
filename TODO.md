# TODO — Melhorias de Acessibilidade do doc-toolkit

> Objetivo: reduzir a barreira de entrada pra quem quer documentar um projeto sem sofrer.

---

## 1. `init` interativo (quick win)

- [ ] Transformar o `init` num wizard com perguntas básicas
- [ ] Perguntar: nome do projeto, tipo de arquitetura, quais docs gerar (multi-select), se tem Prisma
- [ ] Gerar o `doc-toolkit.config.ts` já preenchido com as respostas
- [ ] Usar `@inquirer/prompts` (ou similar) pra prompts interativos
- [ ] Manter fallback pro template estático atual (flag `--no-interactive` ou `--template`)

## 2. Comando `scan` — auto-detecção do projeto

- [ ] Criar comando `npx tsx src/cli.ts scan`
- [ ] Ler `package.json` → extrair dependências pra tech stack (Express, Next.js, Prisma, etc.)
- [ ] Ler `tsconfig.json` → detectar TypeScript e config de build
- [ ] Ler `prisma/schema.prisma` → detectar Prisma e preencher `parsers.prisma`
- [ ] Ler `.env.example` ou `.env` → extrair variáveis de ambiente pro infrastructure
- [ ] Ler `package.json` scripts → extrair scripts pro infrastructure
- [ ] Analisar estrutura de pastas (`src/routes`, `src/services`, etc.) → inferir camadas
- [ ] Gerar `doc-toolkit.config.ts` com ~70-80% preenchido automaticamente
- [ ] Marcar campos inferidos com comentários `// auto-detected` pra fácil revisão

## 3. Presets prontos

- [ ] Criar sistema de presets: `npx tsx src/cli.ts init --preset <nome>`
- [ ] Preset `next-prisma` — Next.js + Prisma + PostgreSQL
- [ ] Preset `express-mongo` — Express + MongoDB + Mongoose
- [ ] Preset `fastify-drizzle` — Fastify + Drizzle ORM
- [ ] Preset `nest-typeorm` — NestJS + TypeORM
- [ ] Permitir listar presets disponíveis: `npx tsx src/cli.ts init --list-presets`
- [ ] Cada preset define: services, dependencies, tech stack, scripts pré-configurados

## 4. Comando `quickstart` — tudo em um

- [ ] Criar comando `npx tsx src/cli.ts quickstart`
- [ ] Combinar: scan → gerar config → generate → validate
- [ ] Zero configuração manual — roda e sai com docs prontos
- [ ] Mostrar resumo do que foi detectado antes de gerar (com opção de cancelar)

---

## Ordem sugerida de implementação

1. **scan** — maior impacto, resolve o "modo preguiça"
2. **init interativo** — melhora a experiência pra quem quer customizar
3. **quickstart** — combina scan + generate, trivial depois do scan pronto
4. **presets** — nice to have, útil pra stacks populares
