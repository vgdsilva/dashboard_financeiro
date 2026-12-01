import { JwtTokenManager } from '@external/security/JwtTokenManager.ts'
import { ScryptPasswordHasher } from '@external/security/ScryptPasswordHasher.ts'

const secret = 'segredo-de-teste-com-mais-de-32-caracteres'
const payload = { userId: 'u1', email: 'a@b.com', name: 'Ana' }

test('Deve gerar e validar um token', async () => {
  const manager = new JwtTokenManager(secret, 60)
  const { token } = await manager.generate(payload)
  expect(await manager.verify(token)).toEqual(payload)
})

test('Deve recusar token expirado, adulterado ou de outra chave', async () => {
  let now = 1_000_000
  const manager = new JwtTokenManager(secret, 60, () => now)
  const { token } = await manager.generate(payload)
  const [h, , s] = token.split('.')
  const forged = Buffer.from(
    JSON.stringify({ sub: 'outro', exp: 9e9 }),
  ).toString('base64url')
  expect(await manager.verify(`${h}.${forged}.${s}`)).toBeUndefined()
  expect(
    await new JwtTokenManager(`${secret}-outra`).verify(token),
  ).toBeUndefined()
  now += 61_000
  expect(await manager.verify(token)).toBeUndefined()
})

test('Não deve aceitar chave curta', () => {
  expect(() => new JwtTokenManager('curta')).toThrow('32 caracteres')
})

test('Deve gerar hash de senha e conferir', async () => {
  const hasher = new ScryptPasswordHasher()
  const hash = await hasher.hash('minha-senha')
  expect(hash).not.toContain('minha-senha')
  expect(await hasher.verify('minha-senha', hash)).toBe(true)
  expect(await hasher.verify('outra-senha', hash)).toBe(false)
})
