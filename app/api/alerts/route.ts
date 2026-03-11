import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function GET() {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })

    const alerts = await sql`
      SELECT a.*, v.nickname as vehicle_nickname, v.plate as vehicle_plate
      FROM alerts a
      JOIN vehicles v ON a.vehicle_id = v.id
      WHERE v.user_id = ${session.userId}
      ORDER BY a.created_at DESC
      LIMIT 50
    `

    return NextResponse.json({ alerts })
  } catch (error) {
    console.error('Get alerts error:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
