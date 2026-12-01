import { GetCurrentUser } from '@application/usecases/GetCurrentUser.ts'
import { Login } from '@application/usecases/Login.ts'
import { RegisterUser } from '@application/usecases/RegisterUser.ts'

import {
  CategoryRepositoryFake,
  PasswordHasherFake,
  TokenManagerFake,
  UserRepositoryFake,
} from '../../mocks/InMemoryRepositories.ts'

let users: UserRepositoryFake
let categories: CategoryRepositoryFake
let register: RegisterUser
let login: Login

beforeEach(() => {
  users = new UserRepositoryFake()
  categories = new CategoryRepositoryFake()
  register = new RegisterUser(
    users,
    categories,
    new PasswordHasherFake(),
    new TokenManagerFake(),
  )
  login = new Login(users, new PasswordHasherFake(), new TokenManagerFake())
})

test('Deve cadastrar o usuário com as categorias padrão da planilha', async () => {
  const output = await register.execute({
    nome: 'Ana',
    email: 'Ana@Email.com',
    senha: '12345678',
  })
  expect(output.usuario.email).toBe('ana@email.com')
  expect(output.token).toBe(`token:${output.usuario.id}`)
  const list = await categories.list(output.usuario.id)
  expect(
    list.some((c) => c.getName() === 'Salário' && c.getType() === 'entrada'),
  ).toBe(true)
  expect(
    list.some((c) => c.getName() === 'Combustível' && c.getType() === 'saida'),
  ).toBe(true)
  const me = await new GetCurrentUser(users).execute({
    userId: output.usuario.id,
  })
  expect(me.nome).toBe('Ana')
})

test('Não deve cadastrar e-mail repetido, senha curta ou e-mail inválido', async () => {
  await register.execute({
    nome: 'Ana',
    email: 'ana@email.com',
    senha: '12345678',
  })
  await expect(
    register.execute({
      nome: 'Ana',
      email: 'ANA@email.com',
      senha: '12345678',
    }),
  ).rejects.toThrow('Este e-mail já está cadastrado')
  await expect(
    register.execute({ nome: 'Bia', email: 'bia@email.com', senha: '123' }),
  ).rejects.toThrow('pelo menos 8 caracteres')
  await expect(
    register.execute({ nome: 'Bia', email: 'bia', senha: '12345678' }),
  ).rejects.toThrow('E-mail inválido')
})

test('Deve fazer login e recusar senha errada', async () => {
  await register.execute({
    nome: 'Ana',
    email: 'ana@email.com',
    senha: '12345678',
  })
  const output = await login.execute({
    email: ' ANA@email.com ',
    senha: '12345678',
  })
  expect(output.usuario.nome).toBe('Ana')
  await expect(
    login.execute({ email: 'ana@email.com', senha: 'errada123' }),
  ).rejects.toThrow('E-mail ou senha inválidos')
  await expect(
    login.execute({ email: 'nao@existe.com', senha: '12345678' }),
  ).rejects.toThrow('E-mail ou senha inválidos')
})
