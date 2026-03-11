import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { sql } from '@/lib/db'

async function getUserId() {
  const cookieStore = await cookies()
  const token = cookieStore.get('session_token')?.value
  if (!token) return null
  const rows = await sql`
    SELECT s.user_id FROM sessions s
    WHERE s.token = ${token} AND s.expires_at > NOW()
  `
  return rows.length > 0 ? rows[0].user_id as number : null
}

export async function PUT(request: Request) {
  try {
    const userId = await getUserId()
    if (!userId) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })
    }

    const { name, email, telefone, cpf } = await request.json()

    if (!name?.trim() || !email?.trim()) {
      return NextResponse.json({ error: 'Nome e email sao obrigatorios' }, { status: 400 })
    }

    // Check if email is already in use by another user
    const existing = await sql`
      SELECT id FROM users WHERE email = ${email.trim()} AND id != ${userId}
    `
    if (existing.length > 0) {
      return NextResponse.json({ error: 'Este email ja esta em uso' }, { status: 409 })
    }

    const cleanCpf = cpf ? cpf.replace(/\D/g, '') : null
    const cleanTelefone = telefone ? telefone.replace(/\D/g, '') : null

    await sql`
      UPDATE users
      SET name = ${name.trim()}, email = ${email.trim()}, telefone = ${cleanTelefone}, cpf = ${cleanCpf}, updated_at = NOW()
      WHERE id = ${userId}
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Profile update error:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
