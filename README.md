# Dashboard Financeiro

Sistema de gestão financeira pessoal que substitui a planilha de fluxo de caixa: o usuário cria a conta,
configura as categorias de entrada e saída, cadastra os lançamentos e acompanha tudo no dashboard e na
visão mês a mês do fluxo de caixa.

```
backend/   API em Node.js + TypeScript (Fastify, PostgreSQL)
frontend/  Aplicação web em React + Vite + Tailwind + shadcn/ui
```

## Da planilha para o sistema

| Na planilha | No sistema |
|---|---|
| Linhas "Renda" e "Despesas" com a descrição | **Categorias** do tipo Entrada ou Saída, com cor, ordem e ativa/inativa. Toda conta nova já vem com as categorias da planilha. |
| Valor em uma célula (categoria × mês) | **Lançamento** com data, valor, categoria e descrição |
| Fórmulas que copiam o mês anterior (salário, parcelas) | **Repetir por N meses** ao criar o lançamento. Depois dá para alterar ou excluir só um mês, o mês e os próximos, ou a série toda. |
| Linhas Entradas, Saídas, Saldo Mês, Saldo Acumulado Ano e Total | Tela **Fluxo de caixa** (mesma tabela) e **Dashboard** (indicadores e gráficos) |

Duas diferenças de propósito em relação à planilha:

- O **saldo acumulado no ano** zera em janeiro. Na planilha a fórmula de janeiro somava o acumulado de dezembro, o que deixava essa linha igual ao acumulado total.
- O **saldo acumulado total** começa com o saldo de tudo o que foi lançado antes do período exibido, em vez de começar do zero na primeira coluna.

## Rodando localmente

Pré-requisitos: Node.js 22+ e PostgreSQL 16+ (ou Docker).

### Backend

```bash
cd backend
npm install
cp env.example .env.dev       # preencha POSTGRES_PASSWORD, DATABASE_URL e JWT_SECRET (32+ caracteres)
docker compose --env-file .env.dev up -d   # PostgreSQL em localhost:5432 (opcional se já tiver um)
npm run db:migrate
npm run dev                   # http://localhost:3333
```

### Frontend

```bash
cd frontend
npm install
npm run dev                   # http://localhost:5173
```

Em desenvolvimento o Vite repassa `/api` para `http://localhost:3333` (ajuste em `VITE_API_PROXY`, ver
`frontend/.env.example`). Abra http://localhost:5173, clique em **Criar conta** e comece a lançar.

## Backend

Segue a organização em camadas do projeto de referência (ERP), com a regra de dependência verificada pelo ESLint
(`import/no-restricted-paths`):

```
src/
  domain/        entidades (User, Category, Transaction), valores (Money, YearMonth...) e serviços
                 puros (CashFlow, Recurrence). Não depende de nada de fora.
  application/   casos de uso (RegisterUser, CreateTransaction, GetCashFlow...), interfaces de
                 repositórios, DAO de consulta, hash de senha e token.
  infra/         controllers REST, contrato do servidor HTTP, repositórios SQL e mapeamento de erros.
  external/      adapters de bibliotecas: Fastify, pg-promise, migrations knex, scrypt e JWT.
  main.ts        composição das dependências.
```

- Valores guardados como `numeric(14,2)` e tratados em centavos no domínio, sem erro de ponto flutuante.
- Senhas com scrypt (`node:crypto`); token JWT HS256 com validade configurável.
- Cada usuário só vê e altera os próprios dados: todas as consultas filtram pelo usuário do token.

### Endpoints

Todos sob `/api`. Exceto cadastro e login, exigem `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/cadastro` | `{ nome, email, senha }` cria a conta com as categorias padrão e devolve o token |
| POST | `/auth/login` | `{ email, senha }` devolve `{ token, expiraEm, usuario }` |
| GET | `/auth/me` | Usuário logado |
| GET | `/categorias?tipo=entrada\|saida&ativa=true` | Lista as categorias |
| POST | `/categorias` | `{ nome, tipo, cor?, ordem?, ativa? }` |
| PUT | `/categorias/:id` | Altera (o tipo só muda se a categoria não tiver lançamentos) |
| DELETE | `/categorias/:id` | Exclui (409 se tiver lançamentos: desative em vez de excluir) |
| GET | `/lancamentos?de&ate&categoriaId&tipo&busca&pagina&tamanhoPagina` | Lista paginada com `totalEntradas` e `totalSaidas` |
| POST | `/lancamentos` | `{ data, valor, categoriaId, descricao?, repetirMeses? }` |
| PUT | `/lancamentos/:id?escopo=unico\|futuros\|todos` | Altera um lançamento ou a repetição |
| DELETE | `/lancamentos/:id?escopo=unico\|futuros\|todos` | Exclui um lançamento ou a repetição |
| GET | `/dashboard/fluxo-de-caixa?de=AAAA-MM&ate=AAAA-MM` | Matriz categoria × mês e saldos (padrão: ano atual, até 60 meses) |

Erros seguem o formato `{ code, message }`: 401 sem login, 404 não encontrado, 409 conflito e 422 validação.

### Testes

```bash
npm test          # unitários (domínio) e integração dos casos de uso com repositórios em memória
npm run test:api  # ponta a ponta contra a API rodando (npm run dev) e o banco
npm run lint
```

## Frontend

React 19, Vite, Tailwind CSS 4, componentes shadcn/ui (Radix), TanStack Query, axios, React Router,
i18next (pt-BR) e Recharts, na mesma organização do projeto de referência (biblioteca).

- **Dashboard**: entradas, saídas e saldos do ano, gráfico de entradas × saídas por mês, saldo acumulado,
  saídas por categoria e últimos lançamentos.
- **Lançamentos**: filtro por mês, tipo, categoria e texto; cadastro com repetição mensal; edição e exclusão
  de um mês ou da série.
- **Fluxo de caixa**: a tabela da planilha, por ano.
- **Categorias**: entradas e saídas, com cor e ativa/inativa.

```bash
npm test        # Vitest + Testing Library + MSW
npm run lint
npm run build
```
