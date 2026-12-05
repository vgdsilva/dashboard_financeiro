# Dashboard Financeiro

> Especificação do produto. Documento vivo: o que está aqui é a referência para construir a V1.
> Itens marcados com **[a confirmar]** são decisões propostas que ainda aguardam validação.

## 1. Visão

Transformar a planilha pessoal de fluxo de caixa em um sistema web para **planejar** (o que vai entrar e sair nos
próximos meses) e **controlar** (o que de fato entrou e saiu), com um bot do Telegram como atalho para o dia a dia.
A web serve para a visão geral e para ajustes pontuais; o Telegram, para registrar e consultar rápido.

Começa para um único usuário (o dono do projeto) e depois abre para família e amigos.

### Da planilha para o sistema

| Na planilha                                       | No sistema                                                  |
|---------------------------------------------------|-------------------------------------------------------------|
| Linha com Tipo (Renda/Despesas) e Descrição        | Categoria (Entrada/Saída) e descrição do lançamento         |
| Coluna por mês com o valor                         | Lançamento individual com data                              |
| Fórmula "repete o mês anterior"                    | Lançamento **fixo** (repetir nos próximos meses)            |
| Linha "Poupança" em jan/2023                       | Saldo inicial da conta                                      |
| Entradas, Saídas, Saldo mês, Acumulados            | Cards de KPI e gráficos, calculados a partir dos lançamentos |
| Tudo é projeção                                    | Cada lançamento é **previsto** ou **pago/recebido**         |

Correções em relação à planilha:

- Investimento não é despesa: na V2 vira transferência para uma conta de investimento.
- O acumulado do ano zera em janeiro.
- Assinaturas e despesas deixam de aparecer como renda por erro de classificação, porque categoria tem tipo.

## 2. Usuários

- **V1:** login por e-mail/senha ou Google (telas já iniciadas em `apps/web`). **Não há cadastro aberto:** usuários
  são criados por um administrador.
- **Perfis:**
  - **User:** acessa só os próprios dados financeiros.
  - **Admin:** tudo o que o User tem, mais o menu **Administração**, com o cadastro de usuários.
- **Primeiro admin:** criado direto por uma migration do migrator (logo após a que cria a tabela `user`), com
  e-mail `admin@dashboard.local`, senha padrão `admin` e `must_change_password = true`. No primeiro login o sistema
  obriga a trocar a senha (e, se quiser, o e-mail) antes de liberar qualquer outra tela. O hash é calculado no próprio
  banco (`pgcrypto`, `crypt(..., gen_salt('bf'))`), então nenhum hash fica versionado.
- **Futuro:** família e amigos. Cada pessoa tem seus dados; espaços compartilhados (ex.: "Casa") ficam para depois.
  O modelo de dados já nasce com o conceito de **espaço** para não precisar migrar.

## 3. Escopo da V1: só movimentações

### Entra

- Cadastro, edição e exclusão de **lançamentos** (entradas e despesas).
- Marcar lançamento como **pago/recebido**. Só o que está pago entra no saldo em conta.
- Lançamento **fixo**: ao criar, opção de repetir nos próximos N meses. Editar/excluir pergunta se vale só para este
  mês ou para este e os próximos.
- **Categorias** por tipo, com cor e subcategoria opcional, editáveis.
- **Saldo inicial** da conta, informado nas configurações. **[a confirmar]**
- Dashboard com seletor de mês/ano, switch Mensal/Anual, cards de KPI, gráficos e abas de lançamentos (seção 5).
- Configurações: nome, saldo inicial, categorias, tema claro/escuro e cor do tema.
- Exportar e restaurar backup em JSON.

### Administração (só Admin)

Tela **Usuários**, acessível pelo menu Administração:

- Lista com nome, e-mail, perfil, forma de login, situação (ativo/desativado) e último acesso.
- **Criar usuário:** nome, e-mail, perfil (User/Admin) e forma de login.
  - Senha: o admin define uma senha provisória, e o usuário é obrigado a trocá-la no primeiro acesso.
  - Google: o usuário entra com a conta Google do e-mail cadastrado. O login com Google só funciona para e-mails já
    cadastrados.
  - Ao criar, o sistema cria o espaço padrão do usuário com as categorias iniciais.
- **Editar:** nome, perfil e forma de login.
- **Desativar/reativar** em vez de excluir. Usuário desativado não consegue entrar e os tokens dele deixam de valer.
- **Redefinir senha:** gera nova senha provisória, com troca obrigatória no próximo acesso.
- Um admin não pode desativar a si mesmo nem remover o próprio perfil de Admin, para o sistema nunca ficar sem admin.
- O admin **não vê** os dados financeiros dos outros usuários.

### Fica para depois

| Versão | Item                                                                                       |
|--------|--------------------------------------------------------------------------------------------|
| V2     | Cartão de crédito: compras, parcelas e faturas (aba "Despesas no crédito")                 |
| V2     | Importar fatura/extrato (CSV, XLS/XLSX, OFX, PDF) com tela de validação antes de gravar   |
| V2     | Metas (card "Meta do mês" com progresso e aba Metas)                                       |
| V2     | Contas múltiplas (corrente, carteira, VA, investimento) e transferências                   |
| V2     | Comparativo mensal em barras e exportar PDF do mês                                         |
| V3     | Bot do Telegram                                                                            |
| V4     | Vários usuários, convites e espaços compartilhados                                         |

## 4. Modelo de dados (V1)

Todos os valores monetários são guardados em **centavos** (`integer`/`bigint`) para evitar erro de arredondamento.
Toda tabela tem `id` (uuid), `created_at` e `updated_at`.

### `user`
| Campo        | Tipo    | Observação                               |
|--------------|---------|------------------------------------------|
| name         | text    |                                          |
| email        | text    | único                                    |
| password_hash| text    | nulo quando o login é só pelo Google      |
| google_id    | text    | opcional                                 |
| role         | text    | `User` ou `Admin`                        |
| login_method | text    | `password` ou `google`                   |
| must_change_password | bool | troca obrigatória no próximo acesso |
| enabled      | bool    | desativado não entra                     |
| last_login_at| timestamp | opcional                               |
| created_by   | uuid    | opcional → user (admin que criou)        |
| theme        | text    | `light`/`dark`                           |
| theme_color  | text    | hex                                      |

### `space` (espaço)
Na V1 cada usuário tem um único espaço, criado junto com o usuário. Ele existe para que, no futuro, contas "Pessoal" e
"Profissional", ou um espaço da família, sejam só mais linhas aqui.

| Campo          | Tipo    | Observação                         |
|----------------|---------|------------------------------------|
| owner_id       | uuid    | → user                             |
| name           | text    | ex.: "Pessoal"                     |
| initial_balance| bigint  | centavos                           |
| initial_date   | date    | a partir de quando o saldo vale    |

### `category`
| Campo     | Tipo   | Observação                                |
|-----------|--------|-------------------------------------------|
| space_id  | uuid   | → space                                   |
| type      | text   | `income` (entrada) ou `expense` (saída)   |
| name      | text   |                                           |
| color     | text   | hex                                       |
| parent_id | uuid   | opcional → category (subcategoria)        |
| archived  | bool   | arquiva em vez de apagar se houver uso    |

Categorias iniciais **[a confirmar]**, a partir da planilha:
- Entrada: Salário, 13º, Férias, Vale-alimentação, Outros.
- Saída: Moradia, Alimentação, Transporte (Combustível, Parcela, Seguro, IPVA, Revisão), Educação, Saúde, Lazer,
  Assinaturas, Contas, Investimento, Outros.

### `transaction` (lançamento)
| Campo        | Tipo    | Observação                                                     |
|--------------|---------|----------------------------------------------------------------|
| space_id     | uuid    | → space                                                        |
| type         | text    | `income` ou `expense`                                          |
| date         | date    | data de vencimento/competência                                 |
| description  | text    |                                                                |
| amount       | bigint  | centavos, sempre positivo; o tipo define o sinal               |
| category_id  | uuid    | → category                                                     |
| paid         | bool    | pago/recebido                                                  |
| paid_at      | date    | opcional, quando foi pago                                       |
| fixed        | bool    | marca de lançamento fixo                                       |
| series_id    | uuid    | opcional; agrupa os lançamentos gerados pelo mesmo "repetir"   |
| notes        | text    | opcional                                                       |
| deleted_at   | timestamp | exclusão lógica                                               |

Na V2 entram `account`, `credit_card`, `invoice`, `transfer`, `goal` e `import_batch`, e `transaction` ganha
`account_id`/`card_id`, `installment` (n/N) e `import_ref`.

## 5. Tela principal (SPA)

Uma única tela, de cima para baixo:

1. **Cabeçalho:** nome, menu do usuário (configurações, backup, sair).
2. **Filtros:** setas ‹ › com seletor de mês e ano, e switch **Mensal/Anual**. No Anual o seletor de mês some e tudo
   considera o ano inteiro.
3. **Cards de KPI:**
   - **Saldo em conta agora:** saldo inicial + entradas pagas − despesas pagas até hoje. Card em destaque.
   - **Receitas do período:** total, com "R$ X a receber" (não pagas).
   - **Despesas do período:** total, com "R$ X a pagar".
   - **Resultado do período:** receitas − despesas (positivo/negativo).
   - **Falta pagar:** soma e quantidade de despesas em aberto no período.
4. **Gráficos:**
   - Receitas × Despesas dos últimos 12 meses (linha).
   - Despesas por categoria e Entradas por categoria (donut, com filtro de categoria).
   - No Anual: saldo acumulado mês a mês.
5. **Abas Entradas | Despesas:** tabela com data, descrição, categoria, subcategoria, valor e checkbox Pago.
   Dividida em blocos **Fixas** e **Variáveis**, cada um com subtotal "R$ pago de R$ previsto".
6. **Botão flutuante "+":** novo lançamento.

Referência visual: dashboards no estilo cards + gráficos + tabelas, com identidade visual própria.

## 6. Regras de cálculo

- **Período:** mês selecionado (Mensal) ou ano selecionado (Anual), pela `date` do lançamento.
- **Previsto:** soma de todos os lançamentos do período. **Realizado:** só os com `paid = true`.
- **Saldo acumulado até uma data:** `initial_balance` + Σ entradas − Σ despesas com `date` ≤ data
  (previsto usa todos; realizado usa só os pagos).
- **Acumulado do ano:** mesma conta, mas começando em 1º de janeiro do ano selecionado.
- Lançamentos com `deleted_at` preenchido nunca entram nos cálculos.

## 7. Arquitetura

Monorepo com npm workspaces:

| Pasta            | O que é                                                                  |
|------------------|--------------------------------------------------------------------------|
| `apps/web`       | React 19, Vite, Tailwind 4, shadcn/ui, React Router                      |
| `apps/api`       | Node + TypeScript + **Fastify**, PostgreSQL                              |
| `apps/migrator`  | Projeto só de banco: migrations, seeds e CLI para aplicar/reverter        |
| `apps/manutencao`| Página estática exibida durante deploy                                   |

### Migrator

As migrations ficam num projeto próprio, separado da API:

- **Nada é compartilhado entre os projetos.** O migrator e a API só se encontram no banco.
- **O `apps/migrator` é o único dono das mudanças de estrutura.** As migrations são arquivos `.sql` escritos à mão e
  numerados (`0001_criar_user.sql`, `0002_...`) em `apps/migrator/migrations/`. O migrator registra as aplicadas numa
  tabela de controle e aplica as pendentes em ordem, cada uma numa transação.
- **A API nunca altera o banco ao subir.** Ela faz SQL manual com o driver `pg` (consultas parametrizadas, sem ORM).
- **Entidades como classes na API** (`User`, `Space`, `Category`, `Transaction`), cada uma **espelho da sua tabela**:
  mesmos campos, mantida à mão. Nada é gerado: quando uma migration muda a tabela, a classe correspondente é ajustada
  no mesmo PR. Os repositórios fazem o `select` manual e preenchem a classe com a linha do banco
  (`Transaction.fromRow(row)`); na gravação, os campos da classe viram os parâmetros do `insert`/`update`. O formato
  que sai na API (DTO) é separado da entidade.
- **Seeds separados por ambiente:** `seeds/base` (categorias padrão, sempre) e `seeds/dev` (usuário e lançamentos de
  exemplo, só em desenvolvimento). A carga da planilha pode virar um seed opcional.
- **Comandos:** `npm run db:new <nome>` (cria o próximo arquivo `.sql` numerado), `db:migrate` (aplica as pendentes),
  `db:status` (mostra aplicadas e pendentes), `db:seed` e `db:reset` (só em dev).
- **No deploy** roda como um passo/contêiner de execução única antes da API: aplica as migrations e termina. Se
  falhar, a API nova não sobe. Isso evita várias instâncias da API migrando ao mesmo tempo.
- Migrations são só para frente em produção. Para desfazer, cria-se uma nova migration que reverte.

Propostas para a API **[a confirmar]**: Zod para validar entrada e saída, SQL manual com `pg` (sem ORM),
JWT para autenticação (o front já guarda o token e lê `exp`/`role`), Vitest para testes.

### Endpoints da V1 (rascunho)

| Método | Rota                              | Uso                                           |
|--------|-----------------------------------|-----------------------------------------------|
| POST   | `/api/auth/login`                 | login por e-mail/senha → `{ token }`          |
| POST   | `/api/auth/method`                | descobre se o e-mail usa senha ou Google      |
| GET    | `/api/auth/google/start`          | início do login com Google                    |
| POST   | `/api/auth/google/session`        | troca o cookie do retorno do Google por token |
| GET    | `/api/me`                         | usuário e configurações                       |
| PATCH  | `/api/me`                         | nome, tema, cor                               |
| GET/PATCH | `/api/space`                   | saldo inicial                                 |
| GET/POST/PATCH/DELETE | `/api/categories`  | categorias                                    |
| GET    | `/api/transactions?from=&to=&type=` | lista do período                            |
| POST   | `/api/transactions`               | cria (com `repeatMonths` opcional)            |
| PATCH/DELETE | `/api/transactions/:id?scope=one\|future` | edita/exclui um ou a série daqui pra frente |
| GET    | `/api/summary?year=&month=`       | KPIs e séries dos gráficos já calculados      |
| GET/POST | `/api/backup`                   | exporta/restaura JSON                         |
| POST   | `/api/auth/change-password`       | troca de senha (obrigatória no primeiro acesso) |
| GET    | `/api/admin/users`                | lista usuários (só Admin)                     |
| POST   | `/api/admin/users`                | cria usuário (só Admin)                       |
| PATCH  | `/api/admin/users/:id`            | edita, desativa/reativa (só Admin)            |
| POST   | `/api/admin/users/:id/reset-password` | nova senha provisória (só Admin)          |

## 8. Perguntas em aberto

1. Saldo inicial: valor informado pelo usuário (proposta) ou começa do zero?
2. Categorias iniciais: as da planilha (proposta), uma lista genérica, ou as duas?
3. Espaços Pessoal/Profissional: necessário já na V1, ou só pessoal (proposta)?
4. ~~Cadastro de usuário~~ **Decidido:** sem cadastro aberto; usuários são criados pelo Admin (seção 3).
5. O Admin também usa o sistema para as próprias finanças (proposta), ou é uma conta só de administração?
