import { requireAuth } from './_auth.js';

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response('', { status: 204 });
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

  // Check authentication
  const auth = await requireAuth(req);
  if (!auth.ok) return new Response(auth.body, { status: auth.status });

  try {
    const {
      title,
      description,
      station,
      submitted_by,
      tags,
      notes1,
      notes2,
      database_url,
      original_creation_date,
      duration,
      file_size,
      file_type,
      is_featured,
      scheduled_publish_date,
      scheduled_unpublish_date,
      category_id,
      collection_id,
      status
    } = await req.json();

    if (!title || !database_url) {
      return new Response('Missing required fields', { status: 400 });
    }

    const XANO = process.env.XANO_BASE_URL;
    
    // Complete the upload in Xano with full metadata
    const response = await fetch(`${XANO}/asset`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${auth.token}`
      },
      body: JSON.stringify({
        title,
        description: description || '',
        station: station || '',
        submitted_by: submitted_by || auth.user.email,
        tags: tags || '',
        notes1: notes1 || '',
        notes2: notes2 || '',
        database_url,
        original_creation_date: original_creation_date || null,
        duration: duration || null,
        file_size: file_size || 0,
        file_type: file_type || '',
        is_featured: is_featured || false,
        scheduled_publish_date: scheduled_publish_date || null,
        scheduled_unpublish_date: scheduled_unpublish_date || null,
        category_id: category_id || null,
        collection_id: collection_id || null,
        user_id: auth.user.id,
        status: status || 'approved' // Admin uploads default to approved
      })
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Xano admin asset creation failed:', error);
      return new Response('Failed to save asset', { status: 500 });
    }

    const asset = await response.json();
    
    return new Response(JSON.stringify({
      success: true,
      asset_id: asset.id,
      asset: asset,
      message: 'Asset uploaded successfully'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Admin upload complete error:', error);
    return new Response('Internal server error', { status: 500 });
  }
};

