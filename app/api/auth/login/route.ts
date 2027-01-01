import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSession, verifyCredentials } from '@/lib/auth';

const schema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(256),
});

export async function POST(req: Request) {
  const origin = req.headers.get('origin');
  if (origin && origin !== new URL(req.url).origin) {
    return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 });
  }

  try {
    const body = schema.parse(await req.json());
    const user = await verifyCredentials(body.email, body.password);
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password' }, {
        status: 401,
        headers: { 'Cache-Control': 'no-store' },
      });
    }
    await createSession(user);
    return NextResponse.json({ user: { id: user.id, name: user.name, role: user.role } }, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
