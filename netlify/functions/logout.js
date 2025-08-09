export default async (req) => {
  if (req.method === 'OPTIONS') return new Response('', { status: 204 });
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

  const cookie = [
    'xano_jwt=',
    'Path=/', 'HttpOnly', 'Secure', 'SameSite=Strict', 'Max-Age=0'
  ].join('; ');

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 
      'Content-Type': 'application/json',
      'Set-Cookie': cookie 
    },
  });
};

