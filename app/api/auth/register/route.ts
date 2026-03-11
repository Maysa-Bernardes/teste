import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { hashPassword, createSession } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const { name, email, password, telefone, cpf } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Nome, email e senha sao obrigatorios' }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'A senha deve ter pelo menos 6 caracteres' }, { status: 400 })
    }

    const existing = await sql`SELECT id FROM users WHERE email = ${email}`
    if (existing.length > 0) {
      return NextResponse.json({ error: 'Este email ja esta em uso' }, { status: 409 })
    }

    const cleanCpf = cpf ? cpf.replace(/\D/g, '') : null
    const cleanTelefone = telefone ? telefone.replace(/\D/g, '') : null

    const passwordHash = await hashPassword(password)
    const rows = await sql`
      INSERT INTO users (name, email, password_hash, telefone, cpf)
      VALUES (${name}, ${email}, ${passwordHash}, ${cleanTelefone}, ${cleanCpf})
      RETURNING id
    `

    const token = await createSession(rows[0].id as number)
    const response = NextResponse.json({ success: true })
    response.cookies.set('session_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60,
      path: '/',
    })

    return response
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}
