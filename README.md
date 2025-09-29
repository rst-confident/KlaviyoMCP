# Klaviyo MCP Server

HTTP streamable Model Context Protocol (MCP) server for Klaviyo API integration. Comprehensive access to Klaviyo's Campaigns, Reporting, Events, Catalogs, and Custom Objects APIs for use in n8n workflows and other MCP clients.

**43 tools** | **Docker-ready** | **n8n AI Agent compatible** | **Complete documentation**

## Features

### Campaigns API
- Get/Create Campaigns
- Campaign Tags & Messages
- Campaign Management

### Reporting API
- Campaign Performance Metrics
- Flow Performance Metrics

### Events API
- Get Events (with filtering)
- Create Single/Bulk Events
- List Metrics

### Catalogs API
- Catalog Items (CRUD)
- Catalog Variants (CRUD)
- Catalog Categories (CRUD)

### Custom Objects API
- Data Sources Management
- Bulk Data Records Creation

### Lists API
- List Management (CRUD)
- Profile Management (Add/Remove)
- List Tags & Flows

### Custom Metrics API
- Create/Update/Delete Custom Metrics
- Custom Conversion Tracking
- Advanced Reporting

### Infrastructure
- **HTTP Streaming (SSE)**: Real-time Server-Sent Events transport
- **Docker Ready**: One-command deployment
- **n8n Compatible**: Direct MCP Client Tool integration

## Quick Start

**📋 Overview:** See [DEPLOYMENT_SUMMARY.md](DEPLOYMENT_SUMMARY.md) for complete deployment guide and next steps.

**🚀 Quick Deploy:** See [SETUP.md](SETUP.md) for fast deployment on any machine.

**🤖 n8n Integration:** See [N8N_INTEGRATION.md](N8N_INTEGRATION.md) for AI Agent setup with system prompts.

**⚡ n8n Quick Config:** See [N8N_CONFIG.md](N8N_CONFIG.md) for exact n8n node configuration settings.

**📦 GitHub:** See [GITHUB_DEPLOYMENT.md](GITHUB_DEPLOYMENT.md) for pushing to GitHub and team sharing.

## Setup

### Prerequisites

- Node.js 18+ (or Docker)
- Klaviyo API Key ([Get it here](https://www.klaviyo.com/settings/account/api-keys))

### Local Development

1. Clone and install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Add your Klaviyo API key to `.env`:
```
KLAVIYO_API_KEY=your_actual_api_key_here
```

4. Run the server:
```bash
npm start
```

Server will be available at `http://localhost:3000`

### Docker Deployment

#### Quick Deploy (Recommended)

**Linux/Mac:**
```bash
chmod +x deploy.sh
./deploy.sh
```

**Windows:**
```bash
deploy.bat
```

The deploy script will:
- Create `.env` from template
- Prompt for your API key
- Check Docker installation
- Handle port conflicts
- Start the server
- Run health check

#### Manual Deploy

1. Create `.env` file with your API key:
```bash
cp .env.example .env
# Edit .env and add your KLAVIYO_API_KEY
```

2. Build and run with docker-compose:
```bash
docker-compose up -d
```

3. Check health:
```bash
curl http://localhost:3000/health
```

### Deploy to Another Machine

#### Option 1: Clone from GitHub (Recommended)

1. **Push to GitHub first** (from your dev machine):
```bash
git init
git add .
git commit -m "Initial commit: Klaviyo MCP Server"
git remote add origin https://github.com/YOUR_USERNAME/klaviyo-mcp-server.git
git push -u origin main
```

2. **On target machine:**
```bash
git clone https://github.com/YOUR_USERNAME/klaviyo-mcp-server.git
cd klaviyo-mcp-server
cp .env.example .env
# Edit .env and add your KLAVIYO_API_KEY
docker-compose up -d
```

#### Option 2: Manual File Transfer

1. Copy these files to the target machine:
   - `Dockerfile`
   - `docker-compose.yml`
   - `package.json`
   - `index.js`
   - `.env.example`
   - `.dockerignore`

2. Create `.env` with your API key

3. Run:
```bash
docker-compose up -d
```

## Usage with n8n

1. In n8n, add **Meta Ads MCP** node (or similar MCP node)
2. Configure connection:
   - **Endpoint:** `wemarket.dk/mcp` (or `localhost:3000/mcp` for local)
   - **Server Transport:** `HTTP Streamable`
3. Connect to your AI Agent node
4. Use the system prompt from [N8N_INTEGRATION.md](N8N_INTEGRATION.md)

**Full integration guide:** See [N8N_INTEGRATION.md](N8N_INTEGRATION.md) for detailed setup with system prompts and examples.

## Available Tools

### Campaign Tools

#### get_campaigns
Get all campaigns with optional filtering.

**Parameters:**
- `filter` (optional): Filter query (e.g., `equals(status,"Sent")`)
- `page_size` (optional): Results per page

#### get_campaign
Get a specific campaign by ID.

**Parameters:**
- `campaign_id` (required): Campaign ID

#### create_campaign
Create a new campaign.

**Parameters:**
- `campaign_data` (required): Full campaign payload

#### get_campaign_tags
Get tags for a campaign.

**Parameters:**
- `campaign_id` (required): Campaign ID

---

### Reporting Tools

#### get_campaign_performance
Get performance metrics for campaigns.

**Parameters:**
- `campaign_id` (optional): Campaign ID
- `start_date` (optional): Start date (YYYY-MM-DD)
- `end_date` (optional): End date (YYYY-MM-DD)

**Example:**
```json
{
  "campaign_id": "ABC123",
  "start_date": "2024-01-01",
  "end_date": "2024-12-31"
}
```

#### get_flow_performance
Get performance metrics for flows.

**Parameters:**
- `flow_id` (optional): Flow ID
- `start_date` (optional): Start date (YYYY-MM-DD)
- `end_date` (optional): End date (YYYY-MM-DD)

---

### Events Tools

#### get_events
Get events with optional filtering.

**Parameters:**
- `metric_id` (optional): Metric ID to filter by
- `profile_id` (optional): Profile ID to filter by
- `start_date` (optional): Start datetime (ISO format)
- `end_date` (optional): End datetime (ISO format)
- `page_size` (optional): Results per page (max 100, default 50)

#### create_event
Create a single event.

**Parameters:**
- `metric_name` (required): Event metric name
- `profile_email` (required): Profile email
- `properties` (optional): Event properties object
- `time` (optional): Event timestamp (ISO format)
- `value` (optional): Event value
- `unique_id` (optional): Unique event ID (UUID recommended)

**Example:**
```json
{
  "metric_name": "Product Viewed",
  "profile_email": "customer@example.com",
  "properties": {
    "product_id": "12345",
    "product_name": "Blue T-Shirt"
  },
  "value": 29.99,
  "unique_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

#### bulk_create_events
Bulk create events (up to 1000 events).

**Parameters:**
- `events_data` (required): Bulk events payload

#### list_metrics
List all available metrics (event types).

**Parameters:** None

---

### Catalog Tools

#### get_catalog_items
Get catalog items with optional filtering.

**Parameters:**
- `filter` (optional): Filter query
- `page_size` (optional): Results per page

#### get_catalog_item
Get a specific catalog item.

**Parameters:**
- `item_id` (required): Catalog item ID

#### create_catalog_item
Create a catalog item.

**Parameters:**
- `external_id` (required): External ID
- `title` (required): Item title
- `description` (required): Item description
- `url` (required): Item URL
- `price` (optional): Item price
- `image_url` (optional): Image URL
- `category_ids` (optional): Array of category IDs

**Example:**
```json
{
  "external_id": "PROD-12345",
  "title": "Blue T-Shirt",
  "description": "Comfortable cotton t-shirt",
  "url": "https://example.com/products/blue-tshirt",
  "price": 29.99,
  "image_url": "https://example.com/images/blue-tshirt.jpg",
  "category_ids": ["$custom:::$default:::Apparel"]
}
```

#### get_catalog_variants
Get catalog variants.

**Parameters:**
- `filter` (optional): Filter query
- `page_size` (optional): Results per page

#### create_catalog_variant
Create a catalog variant.

**Parameters:**
- `external_id` (required): External ID
- `title` (required): Variant title
- `description` (required): Variant description
- `sku` (required): SKU
- `inventory_quantity` (required): Inventory quantity
- `url` (required): URL
- `item_id` (required): Parent item ID
- `price` (optional): Price

#### get_catalog_categories
Get catalog categories.

**Parameters:**
- `filter` (optional): Filter query
- `page_size` (optional): Results per page

#### create_catalog_category
Create a catalog category.

**Parameters:**
- `external_id` (required): External ID
- `name` (required): Category name
- `item_ids` (optional): Array of item IDs

---

### Custom Objects Tools

#### get_data_sources
Get all data sources.

**Parameters:** None

#### create_data_source
Create a data source for custom objects.

**Parameters:**
- `title` (required): Data source title
- `description` (optional): Description
- `visibility` (optional): Visibility (private/shared), default: private

#### bulk_create_data_source_records
Bulk create data source records (up to 500 records).

**Parameters:**
- `data_source_id` (required): Data source ID
- `records` (required): Array of record objects

**Example:**
```json
{
  "data_source_id": "01JKV3YV229CP2NVMXHM5SD9N5",
  "records": [
    {
      "reservation_id": "RES-001",
      "guest_count": 4,
      "created_at": "2024-01-15T10:00:00Z",
      "email": "guest@example.com"
    }
  ]
}
```

---

### Lists Tools

#### get_lists
Get all lists.

**Parameters:**
- `filter` (optional): Filter query
- `page_size` (optional): Results per page

#### get_list
Get a specific list by ID.

**Parameters:**
- `list_id` (required): List ID

#### create_list
Create a new list.

**Parameters:**
- `name` (required): List name

**Example:**
```json
{
  "name": "Newsletter Subscribers"
}
```

#### update_list
Update a list name.

**Parameters:**
- `list_id` (required): List ID
- `name` (required): New list name

#### delete_list
Delete a list.

**Parameters:**
- `list_id` (required): List ID

#### get_list_profiles
Get profiles for a list.

**Parameters:**
- `list_id` (required): List ID
- `page_size` (optional): Results per page (default 20)

#### add_profiles_to_list
Add profiles to a list (up to 1000 profiles).

**Parameters:**
- `list_id` (required): List ID
- `profile_ids` (required): Array of profile IDs

**Example:**
```json
{
  "list_id": "ABC123",
  "profile_ids": ["PROF1", "PROF2", "PROF3"]
}
```

#### remove_profiles_from_list
Remove profiles from a list (up to 1000 profiles).

**Parameters:**
- `list_id` (required): List ID
- `profile_ids` (required): Array of profile IDs

#### get_list_tags
Get tags for a list.

**Parameters:**
- `list_id` (required): List ID

---

### Custom Metrics Tools

#### get_custom_metrics
Get all custom metrics.

**Parameters:**
- `fields` (optional): Sparse fieldsets (e.g., "name,definition.aggregation_method")

#### get_custom_metric
Get a specific custom metric.

**Parameters:**
- `metric_id` (required): Custom metric ID

#### create_custom_metric
Create a custom metric based on existing metrics.

**Parameters:**
- `name` (required): Metric name
- `definition` (required): Metric definition with aggregation_method and metric_groups

**Example:**
```json
{
  "name": "Placed Order - Ecommerce",
  "definition": {
    "aggregation_method": "value",
    "metric_groups": [{
      "metric_id": "T4kAe8",
      "value_property": "Revenue",
      "metric_filters": [{
        "property": "Source Name",
        "filter": {
          "type": "string",
          "operator": "does not equal",
          "value": "subscription"
        }
      }]
    }]
  }
}
```

#### update_custom_metric
Update a custom metric.

**Parameters:**
- `metric_id` (required): Custom metric ID
- `name` (optional): New metric name
- `definition` (optional): New metric definition

#### delete_custom_metric
Delete a custom metric.

**Parameters:**
- `metric_id` (required): Custom metric ID

---

### Extended Reporting Tools

#### query_flow_series
Get flow performance broken down by time interval.

**Parameters:**
- `timeframe` (required): Timeframe object with `key` (e.g., "last_30_days") or `start`/`end` dates
- `conversion_metric_id` (required): Conversion metric ID
- `statistics` (required): Array of statistics (e.g., ["clicks", "open_rate"])
- `interval` (optional): Time interval (daily, weekly, monthly, hourly)
- `filter` (optional): Filter query

**Example:**
```json
{
  "timeframe": { "key": "last_30_days" },
  "conversion_metric_id": "RESQ6t",
  "statistics": ["clicks", "delivery_rate", "open_rate"],
  "interval": "weekly",
  "filter": "equals(flow_id,\"XVTP5Q\")"
}
```

#### query_form_values
Get form performance values.

**Parameters:**
- `timeframe` (required): Timeframe object
- `statistics` (required): Array of statistics (e.g., ["viewed_form", "submits", "submit_rate"])
- `filter` (optional): Filter query
- `group_by` (optional): Group by fields (form_id, form_version_id)

#### query_form_series
Get form performance broken down by time interval.

**Parameters:**
- `timeframe` (required): Timeframe object
- `statistics` (required): Array of statistics
- `interval` (optional): Time interval
- `filter` (optional): Filter query

#### query_segment_values
Get segment performance values.

**Parameters:**
- `timeframe` (required): Timeframe object
- `statistics` (required): Array of statistics (e.g., ["total_members", "members_added"])
- `filter` (optional): Filter query (segment_id)

#### query_segment_series
Get segment performance broken down by time interval.

**Parameters:**
- `timeframe` (required): Timeframe object
- `statistics` (required): Array of statistics
- `interval` (optional): Time interval
- `filter` (optional): Filter query (segment_id)

---

## Endpoints

- `GET /` - Server information and available endpoints
- `GET /health` - Health check (returns JSON status)
- `POST /mcp` - **HTTP Streamable endpoint** (Main MCP protocol endpoint for n8n)

### HTTP Streamable Transport

The `/mcp` endpoint uses **HTTP Streamable** transport (the modern standard, not deprecated SSE):
- Bidirectional streaming communication
- Chunked transfer encoding for real-time responses
- Maintains persistent connection
- Full MCP protocol support
- Compatible with n8n MCP nodes

## Environment Variables

- `KLAVIYO_API_KEY` (required): Your Klaviyo API key
- `KLAVIYO_API_REVISION` (optional): API revision date (default: 2025-01-15)
- `PORT` (optional): Server port (default: 3000)

## Architecture

Built using:
- [@modelcontextprotocol/sdk](https://github.com/modelcontextprotocol/sdk) - MCP protocol implementation
- Express.js - HTTP server
- Klaviyo APIs (Campaigns, Reporting, Events, Catalogs, Custom Objects)

## API Coverage

This server provides **43 tools** covering:
- ✅ Campaigns API (4 tools)
- ✅ Reporting API (7 tools: Campaign, Flow, Form, Segment reports)
- ✅ Events API (4 tools)
- ✅ Catalogs API (9 tools: Items, Variants, Categories)
- ✅ Custom Objects API (3 tools: Data Sources & Records)
- ✅ Lists API (9 tools: List & Profile management)
- ✅ Custom Metrics API (5 tools)
- ✅ Metrics API (2 tools)

## Troubleshooting

**Connection issues:**
- Verify API key is correct in `.env`
- Check server is running: `curl http://localhost:3000/health`
- Check Docker logs: `docker-compose logs -f`

**API errors:**
- Verify your Klaviyo account has access to required APIs
- Check API key permissions include necessary scopes
- Ensure date formats are correct (ISO 8601)
- Review payload structure matches Klaviyo API documentation

**Common issues:**
- Event creation: Use unique_id to avoid duplicates
- Catalog items: Ensure external_id doesn't contain special characters
- Custom objects: Define objects in Klaviyo UI before syncing data

## Resources

- [Klaviyo API Documentation](https://developers.klaviyo.com/en/reference/api_overview)
- [MCP Protocol](https://github.com/modelcontextprotocol/sdk)
- [n8n Integration Guide](https://docs.n8n.io/)

## License

MIT