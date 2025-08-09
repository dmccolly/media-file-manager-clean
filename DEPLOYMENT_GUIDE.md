# Deployment Guide

Complete step-by-step guide to deploy the Media File Manager system.

## 📋 Prerequisites

- GitHub account
- Netlify account
- Xano account (with backend set up)
- Webflow account (with site and CMS access)

## 🚀 Step 1: Repository Setup

1. **Clone or Fork Repository**
   ```bash
   git clone https://github.com/dmccolly/media-file-manager.git
   cd media-file-manager
   ```

2. **Commit Files to Your Repository**
   ```bash
   git add .
   git commit -m "Initial media file manager setup"
   git push origin main
   ```

## 🔧 Step 2: Xano Backend Configuration

### Create Asset Table

1. Log into your Xano workspace
2. Go to **Database** → **Add Table**
3. Name it `asset`
4. Add these fields:

| Field Name | Type | Settings |
|------------|------|----------|
| `id` | Integer | Auto-increment, Primary Key |
| `created_at` | Timestamp | Auto-generated on create |
| `title` | Text | Required, Max 255 chars |
| `description` | Text | Optional, Long text |
| `thumbnail` | Image | Optional |
| `station` | Text | Optional, Max 100 chars |
| `submitted_by` | Text | Optional, Max 255 chars |
| `notes1` | Text | Optional, Long text |
| `notes2` | Text | Optional, Long text |
| `tags` | Text | Optional, Max 500 chars |
| `database_url` | Text | Required, Max 500 chars |
| `original_creation_date` | Date | Optional |
| `file_size` | Integer | Optional |
| `file_type` | Text | Optional, Max 100 chars |
| `duration` | Integer | Optional |
| `is_featured` | Boolean | Default: false |
| `scheduled_publish_date` | Timestamp | Optional |
| `scheduled_unpublish_date` | Timestamp | Optional |
| `category_id` | Integer | Optional |
| `collection_id` | Integer | Optional |
| `user_id` | Integer | Optional |
| `webflow_item_id` | Text | Optional, Max 100 chars |
| `status` | Enum | Values: pending, approved, rejected, archived |

### Create API Endpoints

1. **Authentication Endpoints**
   - `POST /auth/login` - User login
   - `GET /auth/me` - Get current user

2. **Asset Endpoints**
   - `GET /asset` - List assets (with pagination)
   - `GET /asset/{id}` - Get specific asset
   - `POST /asset` - Create new asset
   - `PATCH /asset/{id}` - Update asset
   - `DELETE /asset/{id}` - Delete asset

3. **File Upload Endpoints**
   - `POST /upload/start` - Get upload URL
   - `POST /upload/complete` - Complete upload

### Set Up Webhooks

1. Go to **Settings** → **Webhooks**
2. Add webhook for asset table:
   - **URL**: `https://your-netlify-site.netlify.app/.netlify/functions/webflow-upsert`
   - **Events**: Create, Update, Delete
   - **Table**: asset

## 🌐 Step 3: Netlify Deployment

### Connect Repository

1. Log into Netlify
2. Click **New site from Git**
3. Choose **GitHub** and select your repository
4. Configure build settings:
   - **Build command**: (leave empty)
   - **Publish directory**: (leave empty)
   - **Functions directory**: `netlify/functions`

### Set Environment Variables

Go to **Site settings** → **Environment variables** and add:

```
XANO_BASE_URL=https://x8-abc.xano.io/api:abcd
WEBFLOW_API_TOKEN=your_webflow_v2_api_token
WEBFLOW_COLLECTION_ID=your_media_assets_collection_id
XANO_SERVICE_TOKEN=your_xano_service_token
```

**How to get these values:**

1. **XANO_BASE_URL**: 
   - Go to Xano workspace → Settings → API
   - Copy the base URL (e.g., `https://x8-abc.xano.io/api:abcd`)

2. **WEBFLOW_API_TOKEN**:
   - Go to Webflow Account Settings → Integrations
   - Generate new API token with CMS access

3. **WEBFLOW_COLLECTION_ID**:
   - In Webflow Designer, go to CMS Collections
   - Create "Media Assets" collection (see Step 4)
   - Copy collection ID from URL or API

4. **XANO_SERVICE_TOKEN**:
   - In Xano, go to Settings → API Keys
   - Create service token for server-to-server communication

### Deploy Site

1. Click **Deploy site**
2. Wait for deployment to complete
3. Note your site URL (e.g., `https://amazing-site-123.netlify.app`)

## 📝 Step 4: Webflow CMS Setup

### Create Media Assets Collection

1. In Webflow Designer, go to **CMS Collections**
2. Click **Create New Collection**
3. Name it "Media Assets"
4. Add these fields:

| Field Name | Type | Slug | Required |
|------------|------|------|----------|
| Name | Plain text | `name` | Yes |
| Description | Plain text | `description` | No |
| Tags | Plain text | `tags` | No |
| Station | Plain text | `station` | No |
| Submitted By | Plain text | `submitted-by` | No |
| Notes 1 | Plain text | `notes1` | No |
| Notes 2 | Plain text | `notes2` | No |
| File URL | URL | `file-url` | No |
| Original Creation Date | Date | `original-creation-date` | No |
| File Size | Number | `file-size` | No |
| File Type | Plain text | `file-type` | No |
| Duration | Number | `duration` | No |
| Is Featured | Switch | `is-featured` | No |
| Scheduled Publish Date | Date/Time | `scheduled-publish-date` | No |
| Scheduled Unpublish Date | Date/Time | `scheduled-unpublish-date` | No |
| Category ID | Number | `category-id` | No |
| Collection ID | Number | `collection-id` | No |
| User ID | Number | `user-id` | No |
| Xano ID | Plain text | `xano-id` | No |

5. **Save Collection** and note the Collection ID

## 🔗 Step 5: Webflow Page Integration

### Create User Upload Page

1. **Create New Page**
   - Name: "Upload Media"
   - URL: `/upload`

2. **Add HTML Embed**
   - Drag HTML Embed element to page
   - Copy contents of `webflow-components/user-upload.html`
   - Update `API_BASE` URL:
     ```javascript
     const API_BASE = 'https://your-netlify-site.netlify.app/.netlify/functions';
     ```

3. **Publish Page**

### Create Admin Login Page

1. **Create New Page**
   - Name: "Admin Login"
   - URL: `/admin-login`
   - **Enable password protection**

2. **Add HTML Embed**
   - Copy contents of `webflow-components/admin-login.html`
   - Update `API_BASE` URL

3. **Publish Page**

### Create Admin Dashboard Page

1. **Create New Page**
   - Name: "Admin Dashboard"
   - URL: `/admin-dashboard`
   - **Enable password protection**

2. **Add HTML Embed**
   - Copy contents of `webflow-components/admin-dashboard.html`
   - Update `API_BASE` URL

3. **Publish Page**

## ✅ Step 6: Testing & Verification

### Test User Upload

1. Go to your Webflow upload page
2. Select a test file
3. Fill in title and description
4. Submit upload
5. Verify in Xano that asset was created with status "pending"

### Test Admin Login

1. Go to admin login page
2. Use Xano admin credentials
3. Verify successful login and redirect to dashboard

### Test Admin Dashboard

1. View pending uploads
2. Test approve/reject functionality
3. Test featured asset toggle
4. Test bulk operations

### Test Webflow Sync

1. Approve an asset in admin dashboard
2. Check Webflow CMS collection
3. Verify asset appears with correct data
4. Test updates sync properly

## 🔧 Step 7: Configuration Updates

### Update CORS Settings

In `netlify.toml`, update the CORS origin:

```toml
[[headers]]
  for = "/.netlify/functions/*"
  [headers.values]
    Access-Control-Allow-Origin = "https://your-webflow-site.webflow.io"
```

### Update Xano Webhook URL

In Xano webhook settings, ensure URL is:
```
https://your-netlify-site.netlify.app/.netlify/functions/webflow-upsert
```

## 🚨 Troubleshooting

### Common Issues

1. **Functions not working**
   - Check Netlify function logs
   - Verify environment variables are set
   - Ensure function syntax is correct

2. **CORS errors**
   - Update `netlify.toml` with correct Webflow domain
   - Clear browser cache
   - Check network tab for exact error

3. **Authentication failing**
   - Verify Xano auth endpoints
   - Check JWT token format
   - Ensure cookies are enabled

4. **Uploads failing**
   - Check file size limits
   - Verify Xano upload configuration
   - Test upload URLs manually

5. **Webflow sync not working**
   - Verify webhook URL is correct
   - Check Webflow API token permissions
   - Ensure collection ID matches

### Debug Steps

1. **Check Netlify Function Logs**
   - Go to Netlify dashboard
   - Functions tab → View logs

2. **Test API Endpoints**
   - Use Postman or curl to test endpoints
   - Verify responses and error messages

3. **Check Browser Console**
   - Look for JavaScript errors
   - Verify API calls are being made

4. **Verify Environment Variables**
   - Ensure all required variables are set
   - Check for typos in variable names

## 🎉 Success!

Your Media File Manager is now deployed and ready to use!

- **User Upload**: `https://your-webflow-site.webflow.io/upload`
- **Admin Login**: `https://your-webflow-site.webflow.io/admin-login`
- **Admin Dashboard**: `https://your-webflow-site.webflow.io/admin-dashboard`

## 📞 Support

If you encounter issues:
1. Check this troubleshooting guide
2. Review Netlify function logs
3. Test individual components
4. Verify all configuration steps

