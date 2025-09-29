#!/bin/bash

# Klaviyo MCP Server - Quick Deploy Script
# This script helps deploy the server on a new machine

set -e

echo "🚀 Klaviyo MCP Server - Quick Deploy"
echo "===================================="
echo ""

# Check if .env exists
if [ -f ".env" ]; then
    echo "✅ .env file found"
else
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo ""
    echo "⚠️  IMPORTANT: You need to add your Klaviyo API key to .env"
    echo ""
    read -p "Enter your Klaviyo API key (or press Enter to edit .env manually later): " api_key

    if [ ! -z "$api_key" ]; then
        # Update .env with the API key
        if [[ "$OSTYPE" == "darwin"* ]]; then
            # macOS
            sed -i '' "s/your_klaviyo_api_key_here/$api_key/" .env
        else
            # Linux
            sed -i "s/your_klaviyo_api_key_here/$api_key/" .env
        fi
        echo "✅ API key added to .env"
    else
        echo "⚠️  Please edit .env and add your KLAVIYO_API_KEY before continuing"
        echo ""
        read -p "Press Enter when you've added your API key to .env..."
    fi
fi

echo ""
echo "🔍 Checking Docker..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed"
    echo "Please install Docker from: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose is not installed"
    echo "Please install Docker Compose from: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker is ready"
echo ""

# Check if port 3000 is available
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 || netstat -ano | grep :3000 | grep LISTENING >/dev/null 2>&1; then
    echo "⚠️  Port 3000 is already in use"
    echo ""
    read -p "Would you like to use a different port? (default: 3001): " new_port
    new_port=${new_port:-3001}

    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s/PORT=3000/PORT=$new_port/" .env
    else
        sed -i "s/PORT=3000/PORT=$new_port/" .env
    fi

    echo "✅ Port changed to $new_port in .env"
    PORT=$new_port
else
    PORT=3000
fi

echo ""
echo "🐳 Starting Docker containers..."
echo ""

# Start with Docker Compose
if command -v docker-compose &> /dev/null; then
    docker-compose up -d
else
    docker compose up -d
fi

echo ""
echo "⏳ Waiting for server to start..."
sleep 5

# Health check
echo ""
echo "🔍 Running health check..."
if curl -sf http://localhost:$PORT/health > /dev/null; then
    echo ""
    echo "✅ SUCCESS! Server is running"
    echo ""
    echo "📊 Server Details:"
    echo "   - Health check:  http://localhost:$PORT/health"
    echo "   - MCP endpoint:  http://localhost:$PORT/mcp"
    echo "   - Server info:   http://localhost:$PORT/"
    echo ""
    echo "🔗 For n8n integration:"
    echo "   Endpoint: localhost:$PORT/mcp"
    echo "   Transport: HTTP Streamable"
    echo ""
    echo "📖 Next steps:"
    echo "   - See N8N_INTEGRATION.md for n8n setup"
    echo "   - View logs: docker-compose logs -f"
    echo "   - Stop server: docker-compose down"
else
    echo ""
    echo "⚠️  Health check failed"
    echo ""
    echo "Troubleshooting:"
    echo "   - Check logs: docker-compose logs -f"
    echo "   - Verify .env has valid KLAVIYO_API_KEY"
    echo "   - Check Docker: docker ps"
    echo ""
fi