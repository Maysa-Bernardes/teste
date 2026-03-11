import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { createSession } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const error = searchParams.get('error')

    if (error || !code) {
      return NextResponse.redirect(new URL('/?error=google_auth_failed', request.url))
    }

    const clientId = process.env.GOOGLE_CLIENT_ID
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET
    const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/auth/google/callback`

    if (!clientId || !clientSecret) {
      return NextResponse.redirect(new URL('/?error=google_not_configured', request.url))
    }

    // Exchange code for tokens
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    })

    if (!tokenRes.ok) {
      return NextResponse.redirect(new URL('/?error=google_token_failed', request.url))
    }

    const tokenData = await tokenRes.json()

    // Get user info from Google
    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    })

    if (!userInfoRes.ok) {
      return NextResponse.redirect(new URL('/?error=google_userinfo_failed', request.url))
    }

    const googleUser = await userInfoRes.json()
    const { id: googleId, email, name, picture } = googleUser

    // Check if user already exists with this google_id
    let rows = await sql`
      SELECT id FROM users WHERE google_id = ${googleId}
    `

    if (rows.length === 0) {
      // Check if user exists with same email
      rows = await sql`
        SELECT id FROM users WHERE email = ${email}
      `

      if (rows.length > 0) {
        // Link Google account to existing user
        await sql`
          UPDATE users
          SET google_id = ${googleId}, avatar_url = COALESCE(avatar_url, ${picture}), updated_at = NOW()
          WHERE id = ${rows[0].id}
        `
      } else {
        // Create new user
        rows = await sql`
          INSERT INTO users (name, email, google_id, avatar_url, password_hash)
          VALUES (${name}, ${email}, ${googleId}, ${picture}, 'google_oauth')
          RETURNING id
        `
      }
    } else {
      // Update avatar if changed
      await sql`
        UPDATE users
        SET avatar_url = COALESCE(avatar_url, ${picture}), updated_at = NOW()
        WHERE id = ${rows[0].id}
      `
    }

    const userId = rows[0].id as number
    const token = await createSession(userId)

    const response = NextResponse.redirect(new URL('/dashboard', request.url))
    response.cookies.set('session_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60,
      path: '/',
    })

    return response
  } catch (error) {
    console.error('Google OAuth error:', error)
    return NextResponse.redirect(new URL('/?error=google_auth_error', request.url))
  }
}
