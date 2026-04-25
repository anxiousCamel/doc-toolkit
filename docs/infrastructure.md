# Infraestrutura — doc-toolkit

Configuração de ambiente, serviços e scripts disponíveis.

## Serviços e Portas

| Serviço | Porta | Descrição |
|---|---|---|
| CLI | 0 | Interface de linha de comando (sem servidor) |

## Setup Local

1. Clonar o repositório
2. npm install
3. npx tsx src/cli.ts init (cria o config)
4. Editar doc-toolkit.config.ts com os dados do projeto
5. npx tsx src/cli.ts generate (gera os docs)
6. npx tsx src/cli.ts validate (valida os docs)

## Scripts Disponíveis

| Comando | Descrição |
|---|---|
| `npm install` | Instalar dependências |
| `npm run dev` | Executar CLI via tsx (desenvolvimento) |
| `npm run build` | Compilar TypeScript para dist/ |
| `npm test` | Rodar testes com Vitest |
| `npx tsx src/cli.ts init` | Criar doc-toolkit.config.ts inicial |
| `npx tsx src/cli.ts generate` | Gerar documentação a partir do config |
| `npx tsx src/cli.ts validate` | Validar documentação existente |

## Troubleshooting

### Node version < 18

Atualizar Node.js para versão >= 18

### Config not found

Executar: npx tsx src/cli.ts init

### Schema Prisma não encontrado

Verificar caminho em parsers.prisma.schemaPath no config

