export default async (req) => {
  if (req.method === 'OPTIONS') return new Response('', { status: 204 });
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

  try {
    const { action, asset } = await req.json();
    
    if (!asset) {
      return new Response('No asset data provided', { status: 400 });
    }

    const WEBFLOW_TOKEN = process.env.WEBFLOW_API_TOKEN;
    const COLLECTION_ID = process.env.WEBFLOW_COLLECTION_ID;
    
    if (!WEBFLOW_TOKEN || !COLLECTION_ID) {
      console.error('Missing Webflow configuration');
      return new Response('Webflow not configured', { status: 500 });
    }

    const webflowData = {
      name: asset.title,
      description: asset.description || '',
      tags: asset.tags || '',
      station: asset.station || '',
      'submitted-by': asset.submitted_by || '',
      notes1: asset.notes1 || '',
      notes2: asset.notes2 || '',
      'file-url': asset.database_url || '',
      'original-creation-date': asset.original_creation_date || null,
      'file-size': asset.file_size || 0,
      'file-type': asset.file_type || '',
      duration: asset.duration || 0,
      'is-featured': asset.is_featured || false,
      'scheduled-publish-date': asset.scheduled_publish_date || null,
      'scheduled-unpublish-date': asset.scheduled_unpublish_date || null,
      'category-id': asset.category_id || 0,
      'collection-id': asset.collection_id || 0,
      'user-id': asset.user_id || 0,
      'xano-id': asset.id.toString(),
      _archived: false,
      _draft: asset.status !== 'approved'
    };

    let response;
    
    if (action === 'delete' && asset.webflow_item_id) {
      // Delete from Webflow
      response = await fetch(`https://api.webflow.com/v2/collections/${COLLECTION_ID}/items/${asset.webflow_item_id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${WEBFLOW_TOKEN}`,
          'accept': 'application/json'
        }
      });
      
      if (response.ok) {
        // Clear webflow_item_id in Xano
        await fetch(`${process.env.XANO_BASE_URL}/asset/${asset.id}`, {
          method: 'PATCH',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.XANO_SERVICE_TOKEN || ''}`
          },
          body: JSON.stringify({ webflow_item_id: null })
        });
      }
      
    } else if (asset.webflow_item_id) {
      // Update existing Webflow item
      response = await fetch(`https://api.webflow.com/v2/collections/${COLLECTION_ID}/items/${asset.webflow_item_id}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${WEBFLOW_TOKEN}`,
          'accept': 'application/json',
          'content-type': 'application/json'
        },
        body: JSON.stringify({ fieldData: webflowData })
      });
      
    } else {
      // Create new Webflow item
      response = await fetch(`https://api.webflow.com/v2/collections/${COLLECTION_ID}/items`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${WEBFLOW_TOKEN}`,
          'accept': 'application/json',
          'content-type': 'application/json'
        },
        body: JSON.stringify({ fieldData: webflowData })
      });
      
      if (response.ok) {
        const webflowItem = await response.json();
        // Store webflow_item_id back in Xano
        await fetch(`${process.env.XANO_BASE_URL}/asset/${asset.id}`, {
          method: 'PATCH',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.XANO_SERVICE_TOKEN || ''}`
          },
          body: JSON.stringify({ webflow_item_id: webflowItem.id })
        });
      }
    }

    if (!response.ok) {
      const error = await response.text();
      console.error('Webflow API error:', error);
      return new Response(`Webflow error: ${error}`, { status: response.status });
    }

    return new Response(JSON.stringify({ 
      success: true, 
      action: action,
      webflow_response: response.status 
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Webflow upsert error:', error);
    return new Response('Internal server error', { status: 500 });
  }
};

