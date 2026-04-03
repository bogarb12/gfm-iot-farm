#!/bin/bash
echo "=== Stopping nginx (to free port 80 for Apache) ==="
sudo systemctl stop nginx
sudo systemctl disable nginx

echo "=== Updating Apache config: /gfm-farm/ → port 3100 ==="
sudo sed -i 's|ProxyPass /gfm-farm/ http://127.0.0.1:5002/|ProxyPass /gfm-farm/ http://127.0.0.1:3100/gfm-farm/|g' /etc/apache2/sites-available/ced.nrru.ac.th.conf
sudo sed -i 's|ProxyPassReverse /gfm-farm/ http://127.0.0.1:5002/|ProxyPassReverse /gfm-farm/ http://127.0.0.1:3100/gfm-farm/|g' /etc/apache2/sites-available/ced.nrru.ac.th.conf

echo "=== Enabling Apache proxy modules ==="
sudo a2enmod proxy proxy_http proxy_wstunnel 2>/dev/null

echo "=== Testing Apache config ==="
sudo apachectl configtest

echo "=== Starting Apache ==="
sudo systemctl start apache2

echo "=== Status ==="
sudo systemctl status apache2 --no-pager | head -5
echo ""
echo "Done! Try: https://ced.nrru.ac.th/gfm-farm"
