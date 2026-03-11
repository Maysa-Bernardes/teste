import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { sql } from '@/lib/db'
import { hashPassword, verifyPassword } from '@/lib/auth'

export async function PUT(request: Request) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('session_token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })
    }

    const sessions = await sql`
      SELECT user_id FROM sessions WHERE token = ${token} AND expires_at > NOW()
    `
    if (sessions.length === 0) {
      return NextResponse.json({ error: 'Sessao expirada' }, { status: 401 })
    }

    const userId = sessions[0].user_id
    const { currentPassword, newPassword } = await request.json()

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: 'Preencha todos os campos' }, { status: 400 })
    }
    if (newPassword.length < 6) {
      return NextResponse.json({ error: 'A nova senha deve ter pelo menos 6 caracteres' }, { status: 400 })
    }

    const users = await sql`SELECT password_hash FROM users WHERE id = ${userId}`
    if (users.length === 0) {
      return NextResponse.json({ error: 'Usuario nao encontrado' }, { status: 404 })
    }

    const valid = await verifyPassword(currentPassword, users[0].password_hash as string)
    if (!valid) {
      return NextResponse.json({ error: 'Senha atual incorreta' }, { status: 403 })
    }

    const newHash = await hashPassword(newPassword)
    await sql`UPDATE users SET password_hash = ${newHash}, updated_at = NOW() WHERE id = ${userId}`

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Change password error:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
