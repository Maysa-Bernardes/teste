import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })

    const { id } = await params
    const { nickname, plate, brand, model, color, year, vehicle_type } = await request.json()

    // RN003: Ensure user owns this vehicle
    const existing = await sql`SELECT id FROM vehicles WHERE id = ${id} AND user_id = ${session.userId}`
    if (existing.length === 0) {
      return NextResponse.json({ error: 'Veiculo nao encontrado' }, { status: 404 })
    }

    const rows = await sql`
      UPDATE vehicles SET
        nickname = ${nickname},
        plate = ${plate},
        brand = ${brand},
        model = ${model},
        color = ${color || null},
        year = ${year || null},
        vehicle_type = ${vehicle_type || 'car'},
        updated_at = NOW()
      WHERE id = ${id} AND user_id = ${session.userId}
      RETURNING *
    `

    return NextResponse.json({ vehicle: rows[0] })
  } catch (error) {
    console.error('Update vehicle error:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })

    const { id } = await params
    const existing = await sql`SELECT id FROM vehicles WHERE id = ${id} AND user_id = ${session.userId}`
    if (existing.length === 0) {
      return NextResponse.json({ error: 'Veiculo nao encontrado' }, { status: 404 })
    }

    await sql`DELETE FROM vehicles WHERE id = ${id} AND user_id = ${session.userId}`
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete vehicle error:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
