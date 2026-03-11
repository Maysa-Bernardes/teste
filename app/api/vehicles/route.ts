import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })
    }

    const vehicles = await sql`
      SELECT v.*, 
        (SELECT row_to_json(t.*) FROM telemetry t WHERE t.vehicle_id = v.id ORDER BY t.recorded_at DESC LIMIT 1) as last_telemetry
      FROM vehicles v
      WHERE v.user_id = ${session.userId}
      ORDER BY v.created_at DESC
    `

    return NextResponse.json({ vehicles })
  } catch (error) {
    console.error('Get vehicles error:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })
    }

    const { nickname, plate, brand, model, color, year, vehicle_type, hardware_id } = await request.json()

    if (!nickname || !plate || !brand || !model || !hardware_id) {
      return NextResponse.json({ error: 'Campos obrigatorios nao preenchidos' }, { status: 400 })
    }

    // RN001: hardware_id must be unique
    const existing = await sql`SELECT id FROM vehicles WHERE hardware_id = ${hardware_id}`
    if (existing.length > 0) {
      return NextResponse.json({ error: 'Este ID de hardware ja esta vinculado a outro veiculo' }, { status: 409 })
    }

    const rows = await sql`
      INSERT INTO vehicles (user_id, nickname, plate, brand, model, color, year, vehicle_type, hardware_id)
      VALUES (${session.userId}, ${nickname}, ${plate}, ${brand}, ${model}, ${color || null}, ${year || null}, ${vehicle_type || 'car'}, ${hardware_id})
      RETURNING *
    `

    return NextResponse.json({ vehicle: rows[0] }, { status: 201 })
  } catch (error) {
    console.error('Create vehicle error:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
