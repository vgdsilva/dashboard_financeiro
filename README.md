# dashboard_financeiro
## API (src/api)

### Autenticação JWT

A API valida tokens JWT (HMAC-SHA256) configurados na seção `Jwt` do `appsettings.json`
(`Issuer`, `Audience`, `ExpirationMinutes`). A `Jwt:SigningKey` **não** fica em arquivo versionado e precisa ter
pelo menos 32 bytes; sem ela a API não sobe.

Em desenvolvimento, use user-secrets (o projeto já tem `UserSecretsId`). Em `src/api`:

```powershell
dotnet user-secrets set "Jwt:SigningKey" ([Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48)))
```

Em produção, use a variável de ambiente `Jwt__SigningKey`.

Os tokens são gerados por `ITokenService` (`src/api/Core/Security/TokenService.cs`) com as claims
`ClaimTypes.Sid` (id), `ClaimTypes.Email` e `ClaimTypes.Role`, lidas por `UserInfo`.
`GET /api/auth/me` (exige token) devolve essas claims.

### Login e logout

- `POST /api/auth/login` (anônimo, limitado a 10 tentativas/min por IP): body `{ "login": "...", "password": "..." }`.
  O `login` pode ser o login ou o e-mail do usuário. Responde `{ accessToken, expiresAt, tokenType }`.
  Qualquer falha (usuário inexistente, desativado, excluído, bloqueado ou senha errada) responde **401** com a mesma
  mensagem. Após 5 senhas erradas seguidas o usuário fica bloqueado por 15 minutos (`locked_until`).
- `POST /api/auth/logout` (exige token): revoga o token atual e responde 204. O `jti` do token vai para a tabela
  `revoked_token`, e tokens revogados passam a receber 401. A checagem usa cache em memória (1 minuto para
  "não revogado"), então numa instalação com várias instâncias o logout pode levar até 1 minuto para valer nas outras.
- Pendente: limpeza periódica dos registros de `revoked_token` com `expires_at` no passado (podem ser apagados com
  segurança).

Não há endpoint de cadastro. Para criar um usuário de teste, gere o hash da senha (na raiz do repositório):

```powershell
dotnet run tools/hash-password.cs -- "MinhaSenha123"
```

e insira no Postgres (aplique antes as migrations, que incluem `AddRevokedToken`):

```sql
INSERT INTO public."user"
    (id, name, login, email, role, password_hash, enabled, failed_login_count,
     created_at, updated_at, system_is_deleted)
VALUES
    (gen_random_uuid(), 'Admin', 'admin', 'admin@example.com', 1, '<hash gerado acima>', true, 0,
     now(), now(), false);
```

`role`: 0 = User, 1 = Admin.

### OpenAPI e Scalar

Só no ambiente `Development`, com a API rodando (`dotnet run --launch-profile http` em `src/api`):

- Scalar: <http://localhost:5049/scalar/v1>
- Documento OpenAPI: <http://localhost:5049/openapi/v1.json>

No Scalar, informe o token no esquema de autenticação **Bearer** (sem o prefixo `Bearer `).
