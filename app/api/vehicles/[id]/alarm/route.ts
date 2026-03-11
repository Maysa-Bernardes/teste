import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })

    const { id } = await params
    const { status } = await request.json()

    if (!['armed', 'disarmed'].includes(status)) {
      return NextResponse.json({ error: 'Status invalido' }, { status: 400 })
    }

    const rows = await sql`
      UPDATE vehicles SET alarm_status = ${status}, updated_at = NOW()
      WHERE id = ${id} AND user_id = ${session.userId}
      RETURNING *
    `

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Veiculo nao encontrado' }, { status: 404 })
    }

    return NextResponse.json({ vehicle: rows[0] })
  } catch (error) {
    console.error('Alarm toggle error:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
