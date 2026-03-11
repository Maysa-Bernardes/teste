import { cookies } from 'next/headers'
import { sql } from './db'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function generateToken(): string {
  return crypto.randomBytes(32).toString('hex')
}

export async function createSession(userId: number): Promise<string> {
  const token = generateToken()
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
  await sql`
    INSERT INTO sessions (user_id, token, expires_at)
    VALUES (${userId}, ${token}, ${expiresAt.toISOString()})
  `
  return token
}

export async function getSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get('session_token')?.value
  if (!token) return null

  const rows = await sql`
    SELECT s.*, u.id as user_id, u.name, u.email, u.avatar_url
    FROM sessions s
    JOIN users u ON s.user_id = u.id
    WHERE s.token = ${token} AND s.expires_at > NOW()
  `
  if (rows.length === 0) return null
  return {
    userId: rows[0].user_id as number,
    name: rows[0].name as string,
    email: rows[0].email as string,
    avatarUrl: rows[0].avatar_url as string | null,
  }
}

export async function deleteSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get('session_token')?.value
  if (token) {
    await sql`DELETE FROM sessions WHERE token = ${token}`
    cookieStore.delete('session_token')
  }
}
