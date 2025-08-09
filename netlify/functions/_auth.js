export function getCookie(name, req) {
  const h = req.headers.get('cookie') || '';
  const m = h.match(new RegExp(`${name}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : null;
}

export async function requireAuth(req) {
  const token = getCookie('xano_jwt', req);
  if (!token) return { ok: false, status: 401, body: 'Not authenticated' };

  const XANO = process.env.XANO_BASE_URL;
  const r = await fetch(`${XANO}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) return { ok: false, status: 401, body: 'Invalid session' };

  const user = await r.json();
  // Uncomment to gate admin-only:
  // if (user.role !== 'admin') return { ok:false, status:403, body:'Forbidden' };

  return { ok: true, token, user };
}

export function okJson(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });
}

