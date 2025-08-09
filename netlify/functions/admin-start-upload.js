import { requireAuth } from './_auth.js';

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response('', { status: 204 });
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

  // Check authentication
  const auth = await requireAuth(req);
  if (!auth.ok) return new Response(auth.body, { status: auth.status });

  try {
    const { fileName, fileType, sizeBytes, title } = await req.json();
    
    if (!fileName || !title) {
      return new Response('Missing required fields', { status: 400 });
    }

    const XANO = process.env.XANO_BASE_URL;
    
    // Request upload URL from Xano
    const response = await fetch(`${XANO}/upload/start`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${auth.token}`
      },
      body: JSON.stringify({
        file_name: fileName,
        file_type: fileType,
        file_size: sizeBytes,
        title: title,
        status: 'approved', // Admin uploads are auto-approved
        user_id: auth.user.id
      })
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Xano admin upload start failed:', error);
      return new Response('Failed to prepare upload', { status: 500 });
    }

    const uploadData = await response.json();
    
    return new Response(JSON.stringify({
      upload_url: uploadData.upload_url,
      public_url: uploadData.public_url || uploadData.file_url,
      upload_id: uploadData.id
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Admin upload start error:', error);
    return new Response('Internal server error', { status: 500 });
  }
};

