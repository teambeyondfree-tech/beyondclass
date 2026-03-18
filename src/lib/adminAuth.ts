import crypto from 'crypto'

const SECRET = process.env.ADMIN_TOKEN_SECRET || 'beyondclass-admin-secret'

export function createAdminToken(): string {
  const nonce = crypto.randomBytes(16).toString('hex')
  const sig = crypto.createHmac('sha256', SECRET).update(nonce).digest('hex')
  return `${nonce}.${sig}`
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token) return false
  const parts = token.split('.')
  if (parts.length !== 2) return false
  const [nonce, sig] = parts
  try {
    const expectedSig = crypto.createHmac('sha256', SECRET).update(nonce).digest('hex')
    return crypto.timingSafeEqual(
      Buffer.from(sig, 'hex'),
      Buffer.from(expectedSig, 'hex')
    )
  } catch {
    return false
  }
}
