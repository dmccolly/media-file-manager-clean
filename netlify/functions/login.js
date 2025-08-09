export default async (req) => {
  if (req.method === 'OPTIONS') return new Response('', { status: 204 });
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

  const { email, password } = await req.json().catch(() => ({}));
  if (!email || !password) return new Response('Missing credentials', { status: 400 });

  const XANO = process.env.XANO_BASE_URL;
  const r = await fetch(`${XANO}/auth/login`, {
    method: 'POST', 
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!r.ok) return new Response(await r.text(), { status: r.status });

  const data = await r.json();
  const token = data.authToken;
  if (!token) return new Response('No token received', { status: 500 });

  const cookie = [
    `xano_jwt=${encodeURIComponent(token)}`,
    'Path=/', 'HttpOnly', 'Secure', 'SameSite=Strict', 'Max-Age=86400'
  ].join('; ');

  return new Response(JSON.stringify({ ok: true, user: data.user || null }), {
    status: 200, 
    headers: { 
      'Content-Type': 'application/json', 
      'Set-Cookie': cookie 
    },
  });
};

