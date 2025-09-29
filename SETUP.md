# Quick Setup Guide

## For New Machine Deployment

### Option 1: Clone from GitHub

1. **Clone the repository:**
```bash
git clone https://github.com/YOUR_USERNAME/klaviyo-mcp-server.git
cd klaviyo-mcp-server
```

2. **Create environment file:**
```bash
cp .env.example .env
```

3. **Add your Klaviyo API key to `.env`:**
```env
KLAVIYO_API_KEY=your_actual_klaviyo_api_key_here
```

4. **Deploy with Docker:**
```bash
docker-compose up -d
```

5. **Verify it's running:**
```bash
curl http://localhost:3000/health
```

You should see: `{"status":"ok","service":"klaviyo-mcp-server"}`

### Option 2: Manual Setup (without Docker)

1. **Clone the repository:**
```bash
git clone https://github.com/YOUR_USERNAME/klaviyo-mcp-server.git
cd klaviyo-mcp-server
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create and configure `.env`:**
```bash
cp .env.example .env
# Edit .env and add your KLAVIYO_API_KEY
```

4. **Start the server:**
```bash
npm start
```

## Get Your Klaviyo API Key

1. Log into your Klaviyo account
2. Go to **Settings** → **API Keys**
3. Create a new **Private API Key** with these scopes:
   - `campaigns:read`, `campaigns:write`
   - `flows:read`
   - `events:read`, `events:write`
   - `metrics:read`
   - `catalogs:read`, `catalogs:write`
   - `lists:read`, `lists:write`
   - `profiles:read`, `profiles:write`
   - `custom-objects:read`, `custom-objects:write`
   - `segments:read`
   - `forms:read`

## Using with n8n

Once deployed, configure your n8n MCP node with:

**For local testing:**
- **Endpoint:** `localhost:3000/mcp`
- **Server Transport:** `HTTP Streamable`

**For production:**
- **Endpoint:** `your-domain.com/mcp` (e.g., `wemarket.dk/mcp`)
- **Server Transport:** `HTTP Streamable`

**⚠️ Important:** Use `HTTP Streamable`, NOT "Server Sent Events (Deprecated)"

See [N8N_INTEGRATION.md](N8N_INTEGRATION.md) for detailed n8n setup instructions with system prompts.

## Troubleshooting

### Port already in use
If port 3000 is already in use, change it in `.env`:
```env
PORT=3001
```

### Docker issues
```bash
# Check logs
docker-compose logs -f

# Restart
docker-compose restart

# Stop and remove
docker-compose down
```

### API Key issues
- Verify your API key has the correct scopes
- Check for leading/trailing spaces in `.env`
- Ensure the key starts with your account ID

## Updating

Pull the latest changes:
```bash
git pull origin main
docker-compose down
docker-compose up -d --build
```