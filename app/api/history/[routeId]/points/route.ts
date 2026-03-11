import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function GET(_request: Request, { params }: { params: Promise<{ routeId: string }> }) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })

    const { routeId } = await params

    // Verify ownership through route -> vehicle -> user chain
    const route = await sql`
      SELECT rh.id FROM route_history rh
      JOIN vehicles v ON rh.vehicle_id = v.id
      WHERE rh.id = ${routeId} AND v.user_id = ${session.userId}
    `
    if (route.length === 0) {
      return NextResponse.json({ error: 'Rota nao encontrada' }, { status: 404 })
    }

    const points = await sql`
      SELECT * FROM route_points
      WHERE route_id = ${routeId}
      ORDER BY recorded_at ASC
    `

    return NextResponse.json({ points })
  } catch (error) {
    console.error('Get route points error:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
