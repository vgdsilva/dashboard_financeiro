# Dashboard Financeiro

Sistema web de gestão financeira pessoal, nascido de uma planilha de fluxo de caixa: planejar o que vai entrar e sair
e controlar o que de fato aconteceu. No futuro, com um bot do Telegram para registrar e consultar no dia a dia.

- O que o sistema faz: [docs/PRODUTO.md](docs/PRODUTO.md)
- Fases e andamento: [docs/PLANO.md](docs/PLANO.md)

## Estrutura

| Pasta             | O que é                                                    |
|-------------------|------------------------------------------------------------|
| `apps/web`        | Front-end: React 19, Vite, Tailwind 4, shadcn/ui           |
| `apps/api`        | API: Fastify + TypeScript, SQL manual com `pg` (Fase 1)    |
| `apps/migrator`   | Migrations `.sql` e seeds do banco (Fase 1)                |
| `apps/manutencao` | Página estática exibida durante o deploy                   |
| `docs/`           | Especificação e plano                                      |

## Pré-requisitos

- Node.js 22+ e npm 10+
- PostgreSQL 16+ (a partir da Fase 1; haverá um `docker-compose` para desenvolvimento)

## Como rodar

```bash
npm ci
cp .env.example .env      # preencha os valores
npm run dev:web           # http://localhost:5173
```

O Vite encaminha `/api` para `http://localhost:3000`, onde a API vai rodar.

## Scripts da raiz

| Comando             | O que faz                                              |
|---------------------|--------------------------------------------------------|
| `npm run dev:web`   | Front em modo desenvolvimento                          |
| `npm run dev:api`   | API em modo desenvolvimento                            |
| `npm run lint`      | ESLint em todos os projetos                            |
| `npm run typecheck` | TypeScript em todos os projetos                        |
| `npm run test`      | Testes de todos os projetos                            |
| `npm run build`     | Build de todos os projetos                             |
| `npm run check`     | Tudo acima, na mesma ordem do CI                       |

## Licença

[GPL-3.0](LICENSE)
