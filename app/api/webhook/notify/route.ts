import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'

// This endpoint is called when an alert is created (by the IoT device or backend)
// It dispatches notifications to the user's configured channels (Telegram / WhatsApp)
export async function POST(request: Request) {
  try {
    const { alert_id } = await request.json()
    if (!alert_id) {
      return NextResponse.json({ error: 'alert_id obrigatorio' }, { status: 400 })
    }

    // Get alert + vehicle + user info
    const rows = await sql`
      SELECT 
        a.*, v.nickname as vehicle_nickname, v.plate as vehicle_plate,
        u.name as user_name, u.telegram_chat_id, u.whatsapp_number,
        u.notify_telegram, u.notify_whatsapp
      FROM alerts a
      JOIN vehicles v ON a.vehicle_id = v.id
      JOIN users u ON v.user_id = u.id
      WHERE a.id = ${alert_id}
    `

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Alerta nao encontrado' }, { status: 404 })
    }

    const alert = rows[0]
    const alertLabels: Record<string, string> = {
      vibration: 'Vibracao Suspeita',
      intrusion: 'Invasao Detectada',
      speeding: 'Excesso de Velocidade',
      geofence: 'Saida de Cerca Virtual',
    }

    const alertLabel = alertLabels[alert.alert_type as string] || alert.alert_type
    const message = [
      `🚨 *GUARDIAO VEICULAR*`,
      ``,
      `*${alertLabel}*`,
      `Veiculo: ${alert.vehicle_nickname} (${alert.vehicle_plate})`,
      `${alert.message}`,
      alert.latitude && alert.longitude
        ? `📍 Localizacao: https://www.google.com/maps?q=${alert.latitude},${alert.longitude}`
        : '',
    ].filter(Boolean).join('\n')

    const results: Record<string, string> = {}

    // Send Telegram
    if (alert.notify_telegram && alert.telegram_chat_id) {
      const botToken = process.env.TELEGRAM_BOT_TOKEN
      if (botToken) {
        try {
          const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: alert.telegram_chat_id,
              text: message,
              parse_mode: 'Markdown',
            }),
          })
          results.telegram = res.ok ? 'sent' : 'failed'
        } catch {
          results.telegram = 'error'
        }
      } else {
        results.telegram = 'no_bot_token'
      }
    }

    // Send WhatsApp (via generic webhook - configurable for Twilio, Z-API, etc.)
    if (alert.notify_whatsapp && alert.whatsapp_number) {
      const whatsappApiUrl = process.env.WHATSAPP_API_URL
      const whatsappApiKey = process.env.WHATSAPP_API_KEY
      if (whatsappApiUrl && whatsappApiKey) {
        try {
          const res = await fetch(whatsappApiUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${whatsappApiKey}`,
            },
            body: JSON.stringify({
              phone: alert.whatsapp_number,
              message: message.replace(/\*/g, ''),
            }),
          })
          results.whatsapp = res.ok ? 'sent' : 'failed'
        } catch {
          results.whatsapp = 'error'
        }
      } else {
        results.whatsapp = 'no_api_config'
      }
    }

    return NextResponse.json({ success: true, results })
  } catch (error) {
    console.error('Notify webhook error:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
