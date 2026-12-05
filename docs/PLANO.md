# PLANO de Construção - Dashboard Financeiro

> Plataforma web com conexão ao Telegram. Transformando uma planilha financeira em um sistema web de gestão que permite ter o
> controle do seu fluxo financeiro de entradas e saidas, com controle de cartão de credito junto

Documento vivo. Atualizar a cada fase concluida (marcar checkboxes e datas)

Especificação completa em [PRODUTO.md](PRODUTO.md).

## Fase 0 · Fundação do repositório (concluída em 05/12/2026)

- [x] Remover `.vs/` do repositório e adicionar ao `.gitignore`
- [x] Atualizar o README (hoje descreve a API .NET antiga) com o monorepo e como rodar
- [x] Ajustar o título da página de manutenção
- [x] Preencher `.env.example`, `CLAUDE.md`/`AGENTS.md` com as convenções do projeto
- [x] Scripts da raiz (`dev:web`, `dev:api`, `lint`, `typecheck`, `test`, `build`, `check`)
- [x] CI no GitHub Actions (lint, typecheck, testes e build de `apps/web` e `apps/api`)

## Fase 1 · Banco e API base

- [ ] `apps/migrator`: runner de migrations `.sql` com tabela de controle, `db:new`, `db:migrate`, `db:status`, seeds `base` e `dev`, `db:reset` só em dev
- [ ] Migrations iniciais: `user`, `space`, `category`, `transaction`
- [ ] docker-compose com PostgreSQL para desenvolvimento; migrator roda antes da API
- [ ] `apps/api`: Fastify + TypeScript + Zod, SQL manual com `pg` (sem ORM e sem migrar ao subir)
- [ ] `apps/api`: entidades como classes espelho das tabelas e repositórios com SQL manual que as preenchem
- [ ] Autenticação: login por e-mail/senha com JWT, `/api/auth/method`, login com Google
- [ ] Migration cria o primeiro Admin (`admin@dashboard.local` / `admin`) com troca de senha obrigatória no primeiro acesso
- [ ] Troca de senha obrigatória no primeiro acesso
- [ ] Administração de usuários (API): listar, criar, editar, desativar/reativar, redefinir senha. Criar usuário cria o espaço padrão e as categorias iniciais
- [ ] Testes de integração com banco de teste

## Fase 2 · Movimentações (V1)

- [ ] API: CRUD de categorias e lançamentos, repetir nos próximos meses, editar/excluir um ou a série
- [ ] API: `/api/summary` com KPIs, previsto × realizado e séries dos gráficos
- [ ] Web: layout da tela única com filtros de mês/ano e Mensal/Anual
- [ ] Web: cards de KPI
- [ ] Web: abas Entradas | Despesas com blocos Fixas e Variáveis e checkbox Pago
- [ ] Web: modal de novo lançamento / edição
- [ ] Web: gráficos (Receitas × Despesas 12 meses, donuts por categoria, acumulado anual)
- [ ] Web: configurações (nome, saldo inicial, categorias com cor, tema e cor do tema)
- [ ] Web: menu Administração (só Admin) com a tela de Usuários
- [ ] Backup: exportar e restaurar JSON
- [ ] Carga inicial com os dados da planilha (opcional)

## Fase 3 · V2: cartão, importação e metas

- [ ] Contas e transferências (inclui investimento)
- [ ] Cartão de crédito: compras parceladas e faturas por data de fechamento
- [ ] Importação de fatura/extrato (CSV, XLS/XLSX, OFX, PDF) com tela de validação e deduplicação
- [ ] Metas e card "Meta do mês"
- [ ] Comparativo mensal e exportação em PDF

## Fase 4 · Bot do Telegram

- [ ] Vincular conta do Telegram ao usuário
- [ ] Registrar lançamento por texto livre ("mercado 87,50")
- [ ] Consultar saldo e "falta pagar" do mês
- [ ] Avisos de vencimento

## Fase 5 · Família e amigos

- [ ] Cadastro aberto ou por convite
- [ ] Espaços compartilhados e permissões
- [ ] Deploy em produção com página de manutenção
