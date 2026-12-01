/**
 * Testes de ponta a ponta: precisam da API rodando (npm run dev) e do banco com as migrations.
 * URL base em API_URL (padrão http://localhost:3333).
 */
const baseUrl =
  process.env.API_URL ?? `http://localhost:${process.env.PORT ?? 3333}`

async function call(
  method: string,
  path: string,
  body?: unknown,
  token?: string,
) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const text = await response.text()
  return { status: response.status, body: text ? JSON.parse(text) : undefined }
}

async function newAccount() {
  const email = `teste-${crypto.randomUUID()}@exemplo.com`
  const { status, body } = await call('POST', '/api/auth/cadastro', {
    nome: 'Teste',
    email,
    senha: 'senha-segura',
  })
  expect(status).toBe(201)
  return { email, token: body.token as string }
}

test('Deve exigir token nas rotas protegidas', async () => {
  expect((await call('GET', '/api/categorias')).status).toBe(401)
  expect(
    (await call('GET', '/api/categorias', undefined, 'token-invalido')).status,
  ).toBe(401)
})

test('Deve cadastrar, fazer login e ver o próprio usuário', async () => {
  const { email } = await newAccount()
  const login = await call('POST', '/api/auth/login', {
    email,
    senha: 'senha-segura',
  })
  expect(login.status).toBe(200)
  const me = await call('GET', '/api/auth/me', undefined, login.body.token)
  expect(me.body.email).toBe(email)
  expect(
    (
      await call('POST', '/api/auth/cadastro', {
        nome: 'X',
        email,
        senha: 'senha-segura',
      })
    ).status,
  ).toBe(409)
  expect(
    (await call('POST', '/api/auth/login', { email, senha: 'errada-123' }))
      .status,
  ).toBe(401)
})

test('Deve lançar com repetição e refletir no fluxo de caixa', async () => {
  const { token } = await newAccount()
  const categories = (await call('GET', '/api/categorias', undefined, token))
    .body
  const salary = categories.find((c: any) => c.nome === 'Salário')
  const card = categories.find((c: any) => c.nome === 'Cartão de crédito')

  const created = await call(
    'POST',
    '/api/lancamentos',
    {
      data: '2025-12-05',
      valor: 3326.83,
      categoriaId: salary.id,
      repetirMeses: 3,
    },
    token,
  )
  expect(created.status).toBe(201)
  expect(created.body).toHaveLength(3)
  await call(
    'POST',
    '/api/lancamentos',
    { data: '2026-01-15', valor: 950, categoriaId: card.id },
    token,
  )

  const list = await call(
    'GET',
    '/api/lancamentos?de=2026-01-01&ate=2026-12-31',
    undefined,
    token,
  )
  expect(list.body).toMatchObject({
    total: 3,
    totalEntradas: 6653.66,
    totalSaidas: 950,
  })

  const cashFlow = await call(
    'GET',
    '/api/dashboard/fluxo-de-caixa?de=2026-01&ate=2026-03',
    undefined,
    token,
  )
  expect(cashFlow.status).toBe(200)
  expect(cashFlow.body.saldoInicial).toBe(3326.83)
  expect(cashFlow.body.saldoMes).toEqual([2376.83, 3326.83, 0])
  expect(cashFlow.body.saldoAcumuladoTotal).toEqual([5703.66, 9030.49, 9030.49])

  const removed = await call(
    'DELETE',
    `/api/lancamentos/${created.body[1].id}?escopo=futuros`,
    undefined,
    token,
  )
  expect(removed.body).toEqual({ removidos: 2 })

  const invalid = await call(
    'POST',
    '/api/lancamentos',
    { data: '2026-01-01', valor: 0, categoriaId: card.id },
    token,
  )
  expect(invalid.status).toBe(422)
  expect(invalid.body.message).toBe('O valor deve ser maior que zero')
})

test('Um usuário não enxerga nem altera dados de outro', async () => {
  const ana = await newAccount()
  const bia = await newAccount()
  const [category] = (
    await call('GET', '/api/categorias', undefined, ana.token)
  ).body
  const [transaction] = (
    await call(
      'POST',
      '/api/lancamentos',
      { data: '2026-01-01', valor: 10, categoriaId: category.id },
      ana.token,
    )
  ).body

  expect(
    (
      await call(
        'PUT',
        `/api/categorias/${category.id}`,
        { nome: 'Hack' },
        bia.token,
      )
    ).status,
  ).toBe(404)
  expect(
    (
      await call(
        'DELETE',
        `/api/lancamentos/${transaction.id}`,
        undefined,
        bia.token,
      )
    ).status,
  ).toBe(404)
  const biaList = await call('GET', '/api/lancamentos', undefined, bia.token)
  expect(biaList.body.total).toBe(0)
  const usingOther = await call(
    'POST',
    '/api/lancamentos',
    { data: '2026-01-01', valor: 10, categoriaId: category.id },
    bia.token,
  )
  expect(usingOther.status).toBe(422)
})
