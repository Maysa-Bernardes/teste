import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { cookies } from 'next/headers'

async function getUserId() {
  const cookieStore = await cookies()
  const token = cookieStore.get('session_token')?.value
  if (!token) return null
  const rows = await sql`
    SELECT user_id FROM sessions WHERE token = ${token} AND expires_at > NOW()
  `
  return rows.length > 0 ? rows[0].user_id : null
}

export async function GET() {
  try {
    const userId = await getUserId()
    if (!userId) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })

    const rows = await sql`
      SELECT telegram_chat_id, whatsapp_number, notify_telegram, notify_whatsapp, notify_push
      FROM users WHERE id = ${userId}
    `
    if (rows.length === 0) return NextResponse.json({ error: 'Usuario nao encontrado' }, { status: 404 })

    return NextResponse.json({ settings: rows[0] })
  } catch (error) {
    console.error('Get notification settings error:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const userId = await getUserId()
    if (!userId) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })

    const body = await request.json()
    const { telegram_chat_id, whatsapp_number, notify_telegram, notify_whatsapp, notify_push } = body

    await sql`
      UPDATE users SET
        telegram_chat_id = ${telegram_chat_id || null},
        whatsapp_number = ${whatsapp_number || null},
        notify_telegram = ${!!notify_telegram},
        notify_whatsapp = ${!!notify_whatsapp},
        notify_push = ${notify_push !== false}
      WHERE id = ${userId}
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Update notification settings error:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
