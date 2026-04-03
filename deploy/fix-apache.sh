#!/bin/bash
echo "=== Reloading Apache config ==="
sudo systemctl reload apache2
sleep 1
echo "=== Testing /gfm-farm/ ==="
curl -sI http://localhost/gfm-farm/ 2>&1 | head -3
echo "=== Testing /gfm-farm/api/nodes ==="
curl -s http://localhost/gfm-farm/api/nodes 2>&1 | head -100
