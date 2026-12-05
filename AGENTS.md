# Instruções para agentes

Leia antes de mexer no código: [docs/PRODUTO.md](docs/PRODUTO.md) (o que o sistema faz) e
[docs/PLANO.md](docs/PLANO.md) (fases e o que já foi feito).

## Idioma

Código (nomes de variáveis, funções, classes) em inglês. Textos para o usuário, comentários, commits, PRs e
documentação em português do Brasil.

## Estrutura

Monorepo com npm workspaces:

- `apps/web`: React 19 + Vite + Tailwind 4 + shadcn/ui. Alias `@` aponta para `apps/web/src`.
- `apps/api`: Fastify + TypeScript.
- `apps/migrator`: migrations e seeds do banco (Fase 1).
- `apps/manutencao`: página estática exibida durante o deploy.

## Regras de arquitetura

- **Nada é compartilhado entre projetos.** API e migrator só se encontram no banco.
- **Migrations são `.sql` escritas à mão**, numeradas (`0001_...sql`), só no `apps/migrator`. A API nunca altera o
  banco ao subir.
- **API sem ORM:** SQL manual com o driver `pg`, sempre com parâmetros (`$1`, `$2`…), nunca concatenando valores.
- **Entidades são classes espelho das tabelas**, mantidas à mão. Mudou a tabela numa migration, ajuste a classe no
  mesmo PR. Repositórios fazem o select e preenchem a classe (`Entity.fromRow(row)`). O DTO que sai na API é separado.
- **Dinheiro em centavos** (inteiro), nunca `float`.
- Lançamentos usam exclusão lógica (`deleted_at`).

## Comandos (na raiz)

```bash
npm ci              # instala tudo
npm run dev:web     # front em http://localhost:5173 (proxy /api → localhost:3000)
npm run dev:api     # API
npm run check       # lint + typecheck + testes + build de todos os projetos (o mesmo que o CI)
```

Rode `npm run check` antes de abrir um PR.

## Git

- Nunca commitar `.env`, `.vs/`, `.idea/` ou outros arquivos de IDE.
- Uma branch por mudança, PR para a `master`. Ao concluir um item do `docs/PLANO.md`, marque o checkbox no mesmo PR.
