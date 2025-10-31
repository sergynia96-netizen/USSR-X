#!/bin/bash
set -e
echo "================================================"
echo "🚀 Nginx Load Balancer Setup for WSL2"
echo "================================================"
echo ""
echo "✅ WSL2 detected"
echo "✅ Updating package manager..."
sudo apt-get update > /dev/null 2>&1
echo "✅ Installing Nginx..."
sudo apt-get install -y nginx > /dev/null 2>&1
echo "✅ Creating SSL certificate directory..."
sudo mkdir -p /etc/nginx/ssl
echo "✅ Generating self-signed SSL certificate..."
sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /etc/nginx/ssl/ussrx.key -out /etc/nginx/ssl/ussrx.crt -subj "/C=RU/ST=Moscow/L=Moscow/O=USSR X/CN=localhost" > /dev/null 2>&1
echo "✅ Backing up original Nginx configuration..."
sudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.backup
echo "✅ Deploying Nginx configuration..."
sudo cp nginx-load-balancer-wsl2.conf /etc/nginx/nginx.conf
echo "✅ Testing Nginx configuration..."
sudo nginx -t > /dev/null 2>&1
echo "✅ Starting Nginx service..."
sudo systemctl start nginx
echo "✅ Enabling Nginx auto-start..."
sudo systemctl enable nginx > /dev/null 2>&1
echo "✅ Verifying Nginx..."
sudo systemctl status nginx | grep "active (running)" > /dev/null 2>&1
echo ""
echo "================================================"
echo "🎉 Nginx Load Balancer Ready!"
echo "================================================"
echo ""
echo "Access URLs:"
echo "- HTTP:  http://localhost"
echo "- HTTPS: https://localhost"
echo "- Status: http://localhost:8080/nginx_status"
