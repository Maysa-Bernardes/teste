import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const vehicleId = searchParams.get('vehicle_id')
    const date = searchParams.get('date')

    if (!vehicleId) {
      return NextResponse.json({ error: 'vehicle_id obrigatorio' }, { status: 400 })
    }

    // RN003: Ensure vehicle belongs to user
    const vehicle = await sql`
      SELECT id FROM vehicles WHERE id = ${vehicleId} AND user_id = ${session.userId}
    `
    if (vehicle.length === 0) {
      return NextResponse.json({ error: 'Veiculo nao encontrado' }, { status: 404 })
    }

    let routes
    if (date) {
      routes = await sql`
        SELECT * FROM route_history
        WHERE vehicle_id = ${vehicleId}
          AND DATE(start_time) = ${date}
        ORDER BY start_time DESC
      `
    } else {
      routes = await sql`
        SELECT * FROM route_history
        WHERE vehicle_id = ${vehicleId}
        ORDER BY start_time DESC
        LIMIT 30
      `
    }

    return NextResponse.json({ routes })
  } catch (error) {
    console.error('Get history error:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
