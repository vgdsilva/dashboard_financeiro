# Migrations do EF Core no startup da API

A API pode aplicar as migrations pendentes do EF Core ao iniciar. O padrão é **desligado**.

## Como ligar

Pelo appsettings (`src/api/appsettings.json` ou `appsettings.{Ambiente}.json`):

```json
"Database": {
  "RunMigrationsOnStartup": true
}
```

Pela variável de ambiente, que tem prioridade sobre o appsettings (no nome, `__` corresponde a `:`):

```bash
Database__RunMigrationsOnStartup=true
```

No PowerShell: `$env:Database__RunMigrationsOnStartup = "true"`.
Num docker-compose: `environment: - Database__RunMigrationsOnStartup=true`.

A string de conexão vem de `ConnectionStrings:DefaultConnection` (variável `ConnectionStrings__DefaultConnection`).

## O que acontece

1. `DatabaseMigratorStartup` (`src/api/Core/Startup/DatabaseMigratorStartup.cs`) é uma `IStartupTask`, registrada com
   `services.AddStartupTask<DatabaseMigratorStartup>()` em `ServiceConfiguration`. Ela roda junto com as demais tarefas
   de inicialização (`StartupTaskWebHostExtensions.RunStartupTasks`), disparadas em `ApplicationStarted`. Até as
   tarefas terminarem, o `StartupTasksMiddleware` responde 503 a qualquer requisição.
2. Desligado: grava `Migrations no startup desativadas (Database:RunMigrationsOnStartup=false).` e não toca no banco.
3. Ligado:
   - Lista as migrations pendentes (`GetPendingMigrationsAsync`).
   - Se não houver nenhuma, grava `banco já está atualizado, nada a aplicar.`
   - Se houver, grava a lista, executa `MigrateAsync` e grava `Migration aplicada: <nome>` para cada uma, mais o total.
4. **Fail fast:** qualquer erro (banco fora do ar, credencial errada, SQL inválido) é gravado como `Critical`
   e relançado. Em `AppConfiguration`, a chamada de `RunStartupTasks` captura a exceção, grava
   `Falha nas tarefas de inicialização. A aplicação será encerrada.` (`Fatal`), define o código de saída 1 e chama
   `StopApplication()`. Como `MarkAsCompleted` não é chamado, nenhuma requisição é atendida (só 503) até o processo
   parar. Em container, o orquestrador vê a saída com erro e reinicia ou alerta.

## Criar novas migrations

O `dotnet-ef` já está instalado globalmente nesta máquina. Em `src/api`:

```bash
dotnet ef migrations add <NomeDaMigration> -o Data/Migrations
```

O teste `DbContext_e_criado_pelo_container_e_modelo_bate_com_as_migrations` falha se o modelo mudar sem uma migration nova.

## Cuidados

- **Várias réplicas:** a partir do EF Core 9, `Migrate` usa um lock no banco, então duas instâncias subindo juntas não
  aplicam a mesma migration duas vezes. Mesmo assim, em produção com várias réplicas, prefira ligar a flag em uma
  só instância, ou rodar um job separado (`dotnet ef database update` ou um bundle gerado com `dotnet ef migrations bundle`).
- **Permissões:** o usuário do banco precisa de permissão de DDL quando a flag está ligada.
- **Migrations destrutivas** (drop de coluna ou tabela) rodam sem confirmação. Revise o SQL antes com
  `dotnet ef migrations script <De> <Para>`.

## Testes

`tests/DashboardFinanceiro.Web.Api.Tests/DatabaseMigratorStartupTests.cs` verifica seis pontos, sem precisar de banco:

- o padrão é `false`;
- a variável de ambiente sobrescreve o appsettings;
- desligado, o banco não é acessado;
- ligado com o banco inacessível, a execução lança exceção;
- o migrator está registrado como `IStartupTask`;
- o DbContext é criado pelo container e o modelo bate com as migrations.

Rodar com `dotnet test DashboardFinanceiro.slnx` na raiz do projeto.
