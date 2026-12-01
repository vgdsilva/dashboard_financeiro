import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

import { PasswordHasher } from '@application/security/PasswordHasher.ts'

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>
const KEY_LENGTH = 64

/** Hash de senha com scrypt (node:crypto), no formato "scrypt$<salt>$<hash>" em base64. */
export class ScryptPasswordHasher implements PasswordHasher {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(16)
    const key = await scryptAsync(password, salt, KEY_LENGTH)
    return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`
  }

  async verify(password: string, hash: string): Promise<boolean> {
    const [algorithm, saltText, keyText] = hash.split('$')
    if (algorithm !== 'scrypt' || !saltText || !keyText) return false
    const expected = Buffer.from(keyText, 'base64')
    const actual = await scryptAsync(
      password,
      Buffer.from(saltText, 'base64'),
      expected.length,
    )
    return (
      expected.length === actual.length && timingSafeEqual(expected, actual)
    )
  }
}
