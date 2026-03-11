import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { sql } from '@/lib/db'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('session_token')?.value
    if (!token) {
      return NextResponse.json({ user: null }, { status: 401 })
    }

    const rows = await sql`
      SELECT s.*, u.id as user_id, u.name, u.email, u.avatar_url, u.telefone, u.cpf, u.google_id
      FROM sessions s
      JOIN users u ON s.user_id = u.id
      WHERE s.token = ${token} AND s.expires_at > NOW()
    `
    if (rows.length === 0) {
      return NextResponse.json({ user: null }, { status: 401 })
    }

    return NextResponse.json({
      user: {
        userId: rows[0].user_id,
        name: rows[0].name,
        email: rows[0].email,
        avatarUrl: rows[0].avatar_url,
        telefone: rows[0].telefone || null,
        cpf: rows[0].cpf || null,
        googleId: rows[0].google_id || null,
      }
    })
  } catch (error) {
    console.error('[v0] Me error:', error)
    return NextResponse.json({ user: null }, { status: 500 })
  }
}
