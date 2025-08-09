export default async (req) => {
  if (req.method === 'OPTIONS') return new Response('', { status: 204 });
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

  try {
    const {
      title,
      description,
      station,
      submitted_by,
      tags,
      notes1,
      database_url,
      original_creation_date,
      duration,
      file_size,
      file_type,
      upload_id
    } = await req.json();

    if (!title || !database_url) {
      return new Response('Missing required fields', { status: 400 });
    }

    const XANO = process.env.XANO_BASE_URL;
    
    // Complete the upload in Xano with metadata
    const response = await fetch(`${XANO}/asset`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.XANO_SERVICE_TOKEN || ''}`
      },
      body: JSON.stringify({
        title,
        description: description || '',
        station: station || '',
        submitted_by: submitted_by || '',
        tags: tags || '',
        notes1: notes1 || '',
        database_url,
        original_creation_date: original_creation_date || null,
        duration: duration || null,
        file_size: file_size || 0,
        file_type: file_type || '',
        status: 'pending', // Guest uploads need approval
        is_featured: false
      })
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Xano asset creation failed:', error);
      return new Response('Failed to save asset', { status: 500 });
    }

    const asset = await response.json();
    
    return new Response(JSON.stringify({
      success: true,
      asset_id: asset.id,
      message: 'Upload submitted for review'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Guest upload complete error:', error);
    return new Response('Internal server error', { status: 500 });
  }
};

