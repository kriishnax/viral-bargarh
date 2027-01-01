import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

function getSecret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32) throw new Error('AUTH_SECRET is not configured securely.');
  return new TextEncoder().encode(value);
}

export async function middleware(req: NextRequest) {
  if (!req.nextUrl.pathname.startsWith('/admin')) {
    return NextResponse.next();
  }

  const isLoginPage = req.nextUrl.pathname === '/admin/login';
  const token = req.cookies.get('vb_admin_session')?.value;
  if (!token) {
    return isLoginPage
      ? NextResponse.next()
      : NextResponse.redirect(new URL('/admin/login', req.url));
  }

  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ['HS256'],
      issuer: 'viral-bargarh',
      audience: 'viral-bargarh-admin',
    });
    if (!payload.sub || !['ADMIN', 'EDITOR'].includes(String(payload.role))) {
      throw new Error('Invalid role');
    }
    return isLoginPage
      ? NextResponse.redirect(new URL('/admin', req.url))
      : NextResponse.next();
  } catch {
    if (isLoginPage) return NextResponse.next();
    const response = NextResponse.redirect(new URL('/admin/login', req.url));
    response.cookies.delete('vb_admin_session');
    return response;
  }
}

export const config = { matcher: ['/admin/:path*'] };
