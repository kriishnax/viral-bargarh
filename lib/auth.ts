import { cookies } from 'next/headers';
import { jwtVerify, SignJWT } from 'jose';
import { prisma } from './prisma';
import bcrypt from 'bcryptjs';

const authSecret = process.env.AUTH_SECRET;
if (!authSecret || authSecret.length < 32) {
  throw new Error('AUTH_SECRET must be set to a random value of at least 32 characters.');
}
const secret = new TextEncoder().encode(authSecret);
const COOKIE = 'vb_admin_session';

export async function verifyCredentials(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function createSession(user: { id: string; email: string; role: string }) {
  const token = await new SignJWT({ sub: user.id, email: user.email, role: user.role })
    .setProtectedHeader({ alg: 'HS256' }).setIssuer('viral-bargarh').setAudience('viral-bargarh-admin').setIssuedAt().setExpirationTime('2h').sign(secret);
  const store = await cookies();
  store.set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 2 });
}

export async function getSession() {
  try {
    const store = await cookies();
    const token = store.get(COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'], issuer: 'viral-bargarh', audience: 'viral-bargarh-admin' });
    return payload as { sub: string; email: string; role: string };
  } catch { return null; }
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session?.sub || !['ADMIN', 'EDITOR'].includes(session.role)) throw new Error('UNAUTHORIZED');
  return session;
}

export async function clearSession() {
  const store = await cookies();
  store.set(COOKIE, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', expires: new Date(0), path: '/' });
}
