import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function POST(req: Request) {
  try {
    const { email } = await req.json()

    if (!email) {
      return NextResponse.json({ error: "Email obrigatorio" }, { status: 400 })
    }

    const users = await sql`SELECT id, name, email FROM users WHERE email = ${email}`

    if (users.length > 0) {
      const token = crypto.randomUUID()
      const expires = new Date(Date.now() + 1000 * 60 * 30) // 30 min

      await sql`
        UPDATE users
        SET reset_token = ${token}, reset_token_expires = ${expires.toISOString()}
        WHERE id = ${users[0].id}
      `

      // In production, send an email with the reset link:
      // https://yourdomain.com/reset-password?token=${token}
      console.log(`[Guardiao] Reset link for ${email}: /reset-password?token=${token}`)
    }

    // Always return success to prevent email enumeration
    return NextResponse.json({ message: "Se o email existir, enviaremos um link de recuperacao." })
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
