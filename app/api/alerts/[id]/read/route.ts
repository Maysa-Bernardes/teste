import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })

    const { id } = await params

    await sql`
      UPDATE alerts SET is_read = true
      WHERE id = ${id} AND vehicle_id IN (
        SELECT v.id FROM vehicles v WHERE v.user_id = ${session.userId}
      )
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Mark alert read error:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
