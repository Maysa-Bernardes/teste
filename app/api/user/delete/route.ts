import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { sql } from '@/lib/db'

export async function DELETE() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('session_token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })
    }

    const rows = await sql`
      SELECT s.user_id FROM sessions s
      WHERE s.token = ${token} AND s.expires_at > NOW()
    `
    if (rows.length === 0) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })
    }

    const userId = rows[0].user_id as number

    // Delete in order: sessions, alerts, route_points (via route_history), route_history, telemetry, vehicles, user
    await sql`DELETE FROM sessions WHERE user_id = ${userId}`
    await sql`
      DELETE FROM route_points WHERE route_id IN (
        SELECT rh.id FROM route_history rh
        JOIN vehicles v ON rh.vehicle_id = v.id
        WHERE v.user_id = ${userId}
      )
    `
    await sql`
      DELETE FROM route_history WHERE vehicle_id IN (
        SELECT id FROM vehicles WHERE user_id = ${userId}
      )
    `
    await sql`
      DELETE FROM alerts WHERE vehicle_id IN (
        SELECT id FROM vehicles WHERE user_id = ${userId}
      )
    `
    await sql`
      DELETE FROM telemetry WHERE vehicle_id IN (
        SELECT id FROM vehicles WHERE user_id = ${userId}
      )
    `
    await sql`DELETE FROM vehicles WHERE user_id = ${userId}`
    await sql`DELETE FROM users WHERE id = ${userId}`

    // Clear the session cookie
    const response = NextResponse.json({ success: true })
    response.cookies.set('session_token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    })

    return response
  } catch (error) {
    console.error('Delete account error:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
