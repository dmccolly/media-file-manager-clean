import { requireAuth, okJson } from './_auth.js';

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response('', { status: 204 });

  // Check authentication for all operations
  const auth = await requireAuth(req);
  if (!auth.ok) return new Response(auth.body, { status: auth.status });

  const XANO = process.env.XANO_BASE_URL;
  const url = new URL(req.url);
  const assetId = url.searchParams.get('id');

  try {
    switch (req.method) {
      case 'GET':
        // List all assets or get specific asset
        if (assetId) {
          const response = await fetch(`${XANO}/asset/${assetId}`, {
            headers: { 'Authorization': `Bearer ${auth.token}` }
          });
          if (!response.ok) return new Response('Asset not found', { status: 404 });
          const asset = await response.json();
          return okJson(asset);
        } else {
          // List all assets with pagination
          const page = url.searchParams.get('page') || '1';
          const limit = url.searchParams.get('limit') || '20';
          const status = url.searchParams.get('status') || '';
          
          let endpoint = `${XANO}/asset?page=${page}&per_page=${limit}`;
          if (status) endpoint += `&status=${status}`;
          
          const response = await fetch(endpoint, {
            headers: { 'Authorization': `Bearer ${auth.token}` }
          });
          if (!response.ok) return new Response('Failed to fetch assets', { status: 500 });
          const assets = await response.json();
          return okJson(assets);
        }

      case 'PATCH':
        // Update asset
        if (!assetId) return new Response('Asset ID required', { status: 400 });
        
        const updateData = await req.json();
        const response = await fetch(`${XANO}/asset/${assetId}`, {
          method: 'PATCH',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${auth.token}` 
          },
          body: JSON.stringify(updateData)
        });
        
        if (!response.ok) {
          const error = await response.text();
          return new Response(error, { status: response.status });
        }
        
        const updatedAsset = await response.json();
        return okJson(updatedAsset);

      case 'DELETE':
        // Delete asset
        if (!assetId) return new Response('Asset ID required', { status: 400 });
        
        const deleteResponse = await fetch(`${XANO}/asset/${assetId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${auth.token}` }
        });
        
        if (!deleteResponse.ok) {
          return new Response('Failed to delete asset', { status: 500 });
        }
        
        return okJson({ success: true, message: 'Asset deleted successfully' });

      case 'POST':
        // Bulk operations or special actions
        const { action, asset_ids, data } = await req.json();
        
        switch (action) {
          case 'bulk_update':
            // Update multiple assets
            const bulkPromises = asset_ids.map(id => 
              fetch(`${XANO}/asset/${id}`, {
                method: 'PATCH',
                headers: { 
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${auth.token}` 
                },
                body: JSON.stringify(data)
              })
            );
            
            await Promise.all(bulkPromises);
            return okJson({ success: true, message: 'Bulk update completed' });
            
          case 'approve':
            // Approve pending assets
            const approvePromises = asset_ids.map(id => 
              fetch(`${XANO}/asset/${id}`, {
                method: 'PATCH',
                headers: { 
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${auth.token}` 
                },
                body: JSON.stringify({ status: 'approved' })
              })
            );
            
            await Promise.all(approvePromises);
            return okJson({ success: true, message: 'Assets approved' });
            
          case 'feature':
            // Toggle featured status
            const featureResponse = await fetch(`${XANO}/asset/${asset_ids[0]}`, {
              method: 'PATCH',
              headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${auth.token}` 
              },
              body: JSON.stringify({ is_featured: data.is_featured })
            });
            
            if (!featureResponse.ok) {
              return new Response('Failed to update featured status', { status: 500 });
            }
            
            return okJson({ success: true, message: 'Featured status updated' });
            
          default:
            return new Response('Unknown action', { status: 400 });
        }

      default:
        return new Response('Method not allowed', { status: 405 });
    }
  } catch (error) {
    console.error('Admin files API error:', error);
    return new Response('Internal server error', { status: 500 });
  }
};

