# Media File Manager

A complete media asset management system built for Webflow CMS integration with Xano backend and Netlify Functions.

## 🎯 Overview

This system provides:
- **User Upload Interface**: Simple, clean upload form for public users
- **Admin Dashboard**: Full-featured management interface with complete field access
- **Xano Integration**: Complete backend with file storage and metadata management
- **Webflow CMS Sync**: Automatic synchronization with Webflow CMS collections
- **Netlify Functions**: Serverless API endpoints for all operations

## 🏗️ Architecture

```
User Upload → Netlify Functions → Xano Backend → Webflow CMS
Admin Dashboard → Netlify Functions → Xano Backend → Webflow CMS
```

## 📁 Project Structure

```
media-file-manager/
├── netlify.toml                    # Netlify configuration
├── netlify/functions/              # Serverless API endpoints
│   ├── _auth.js                   # Shared authentication helper
│   ├── login.js                   # User authentication
│   ├── logout.js                  # Session termination
│   ├── guest-start-upload.js      # Guest upload initiation
│   ├── guest-complete-upload.js   # Guest upload completion
│   ├── admin-start-upload.js      # Admin upload initiation
│   ├── admin-complete-upload.js   # Admin upload completion
│   ├── admin-files.js             # Asset management API
│   └── webflow-upsert.js          # Webflow CMS synchronization
├── webflow-components/             # Embeddable HTML components
│   ├── user-upload.html           # Simple user upload interface
│   ├── admin-login.html           # Admin authentication page
│   └── admin-dashboard.html       # Full admin management interface
└── README.md                      # This file
```

## 🚀 Deployment Setup

### 1. Netlify Deployment

1. Connect this repository to Netlify
2. Set build command: (leave empty)
3. Set publish directory: (leave empty)
4. Deploy site

### 2. Environment Variables

Set these in Netlify Site Settings → Environment Variables:

```
XANO_BASE_URL=https://x8-abc.xano.io/api:abcd
WEBFLOW_API_TOKEN=your_webflow_v2_api_token
WEBFLOW_COLLECTION_ID=your_media_assets_collection_id
XANO_SERVICE_TOKEN=your_xano_service_token
```

### 3. Xano Backend Setup

Create an `asset` table with these fields:

```sql
id: integer (auto-increment, primary key)
created_at: timestamp (auto-generated)
title: text (required)
description: text
thumbnail: image
station: text
submitted_by: text
notes1: text
notes2: text
tags: text
database_url: text (required)
original_creation_date: date
file_size: integer
file_type: text
duration: integer
is_featured: boolean (default: false)
scheduled_publish_date: timestamp
scheduled_unpublish_date: timestamp
category_id: integer
collection_id: integer
user_id: integer
webflow_item_id: text (nullable)
status: enum('pending','approved','rejected','archived')
```

### 4. Webflow CMS Collection

Create a "Media Assets" collection with these fields:

- **name** (Name field) - maps to `title`
- **description** (Plain text) - maps to `description`
- **tags** (Plain text) - maps to `tags`
- **station** (Plain text) - maps to `station`
- **submitted-by** (Plain text) - maps to `submitted_by`
- **notes1** (Plain text) - maps to `notes1`
- **notes2** (Plain text) - maps to `notes2`
- **file-url** (URL) - maps to `database_url`
- **original-creation-date** (Date) - maps to `original_creation_date`
- **file-size** (Number) - maps to `file_size`
- **file-type** (Plain text) - maps to `file_type`
- **duration** (Number) - maps to `duration`
- **is-featured** (Switch) - maps to `is_featured`
- **scheduled-publish-date** (Date/Time) - maps to `scheduled_publish_date`
- **scheduled-unpublish-date** (Date/Time) - maps to `scheduled_unpublish_date`
- **category-id** (Number) - maps to `category_id`
- **collection-id** (Number) - maps to `collection_id`
- **user-id** (Number) - maps to `user_id`
- **xano-id** (Plain text) - maps to `id`

## 🔧 Webflow Integration

### Embedding Components

#### User Upload Page
1. Create a new page in Webflow
2. Add an HTML Embed element
3. Copy the contents of `webflow-components/user-upload.html`
4. Update the `API_BASE` URL in the script to your Netlify site URL
5. Publish the page

#### Admin Login Page
1. Create a password-protected page in Webflow
2. Add an HTML Embed element
3. Copy the contents of `webflow-components/admin-login.html`
4. Update the `API_BASE` URL in the script
5. Publish the page

#### Admin Dashboard
1. Create a password-protected page in Webflow
2. Add an HTML Embed element
3. Copy the contents of `webflow-components/admin-dashboard.html`
4. Update the `API_BASE` URL in the script
5. Publish the page

### URL Configuration

After deployment, update the `API_BASE` constant in each HTML file:

```javascript
const API_BASE = 'https://your-netlify-site.netlify.app/.netlify/functions';
```

## 🔐 Authentication Flow

1. Admin logs in via `/admin-login`
2. Credentials validated against Xano
3. JWT token stored in HttpOnly cookie
4. Admin dashboard accessible at `/admin-dashboard`
5. All admin operations require valid authentication

## 📊 Data Flow

### Guest Upload
1. User selects file and enters metadata
2. `guest-start-upload` requests upload URL from Xano
3. File uploaded directly to storage
4. `guest-complete-upload` saves metadata with status "pending"
5. Asset awaits admin approval

### Admin Upload
1. Admin selects file and enters full metadata
2. `admin-start-upload` requests upload URL from Xano
3. File uploaded directly to storage
4. `admin-complete-upload` saves metadata with status "approved"
5. Asset immediately available

### Webflow Sync
1. Xano triggers webhook on asset create/update/delete
2. `webflow-upsert` function receives webhook
3. Asset data mapped to Webflow CMS fields
4. Webflow collection item created/updated/deleted
5. `webflow_item_id` stored back in Xano for future updates

## 🛠️ API Endpoints

### Authentication
- `POST /login` - User authentication
- `POST /logout` - Session termination

### Guest Operations
- `POST /guest-start-upload` - Initiate guest upload
- `POST /guest-complete-upload` - Complete guest upload

### Admin Operations
- `POST /admin-start-upload` - Initiate admin upload
- `POST /admin-complete-upload` - Complete admin upload
- `GET /admin-files` - List assets (with pagination)
- `GET /admin-files?id={id}` - Get specific asset
- `PATCH /admin-files?id={id}` - Update asset
- `DELETE /admin-files?id={id}` - Delete asset
- `POST /admin-files` - Bulk operations

### Webhooks
- `POST /webflow-upsert` - Xano → Webflow synchronization

## 🎨 Features

### User Interface
- Clean, responsive design
- File drag-and-drop support
- Real-time upload progress
- Form validation and error handling
- Mobile-friendly layout

### Admin Interface
- Complete asset management
- Bulk operations (approve, archive, delete)
- Advanced filtering and search
- Pagination for large datasets
- Featured asset management
- Scheduled publishing
- Status workflow management

### Technical Features
- JWT-based authentication
- HttpOnly cookie security
- CORS configuration
- File size validation
- Error handling and logging
- Responsive design
- Progressive enhancement

## 🔍 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Update `netlify.toml` with your Webflow domain
   - Ensure environment variables are set correctly

2. **Authentication Failures**
   - Verify Xano authentication endpoints
   - Check JWT token configuration
   - Ensure cookies are enabled

3. **Upload Failures**
   - Verify Xano file upload configuration
   - Check file size limits
   - Ensure storage permissions

4. **Webflow Sync Issues**
   - Verify Webflow API token permissions
   - Check collection ID and field mappings
   - Ensure webhook URL is correct

### Debug Mode

Enable debug logging by adding to your Netlify environment:
```
DEBUG=true
```

## 📝 License

This project is licensed under the MIT License.

## 🤝 Support

For support and questions:
1. Check the troubleshooting section
2. Review Netlify function logs
3. Verify Xano backend configuration
4. Test API endpoints individually

