import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from '@/lib/auth'

export async function proxy(request: NextRequest) {
  const session = await auth()
  const { pathname } = request.nextUrl

  // Logged-in users hitting "/" → redirect to "/home"
  if (pathname === '/' && session?.user) {
    return NextResponse.redirect(new URL('/home', request.url))
  }

  // Logged-out users hitting "/home" → redirect to "/"
  if (pathname === '/home' && !session?.user) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  const response = NextResponse.next()
  response.headers.set('x-pathname', pathname)
  return response
}
