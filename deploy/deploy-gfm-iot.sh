#!/bin/bash
echo "=== 1. Revert /gfm-farm back to port 5002 (ระบบเก่า) ==="
sudo sed -i 's|ProxyPass /gfm-farm http://127.0.0.1:3100/gfm-farm|ProxyPass /gfm-farm/ http://127.0.0.1:5002/|g' /etc/apache2/sites-available/ced.nrru.ac.th.conf
sudo sed -i 's|ProxyPassReverse /gfm-farm http://127.0.0.1:3100/gfm-farm|ProxyPassReverse /gfm-farm/ http://127.0.0.1:5002/|g' /etc/apache2/sites-available/ced.nrru.ac.th.conf

echo "=== 2. Add /gfm-iot proxy to port 3100 (ระบบใหม่) ==="
# Add before </VirtualHost> in port 80 block (line ~55)
sudo sed -i '/ProxyPass \/gfm-farm\/ http:\/\/127.0.0.1:5002\//a\    # GFM IoT Farm Monitoring System\n    ProxyPass /gfm-iot http://127.0.0.1:3100/gfm-iot\n    ProxyPassReverse /gfm-iot http://127.0.0.1:3100/gfm-iot' /etc/apache2/sites-available/ced.nrru.ac.th.conf

echo "=== 3. Copy to sites-enabled ==="
sudo cp /etc/apache2/sites-available/ced.nrru.ac.th.conf /etc/apache2/sites-enabled/ced.nrru.ac.th.conf

echo "=== 4. Verify config ==="
echo "--- gfm-farm (เก่า port 5002) ---"
grep "gfm-farm" /etc/apache2/sites-enabled/ced.nrru.ac.th.conf
echo "--- gfm-iot (ใหม่ port 3100) ---"
grep "gfm-iot" /etc/apache2/sites-enabled/ced.nrru.ac.th.conf

echo "=== 5. Test Apache config ==="
sudo apachectl configtest 2>&1

echo "=== 6. Restart Apache + PM2 ==="
sudo systemctl restart apache2
pm2 restart gfm-iot-farm

sleep 2

echo "=== 7. Test all systems ==="
echo -n "GFM Assessment เก่า (/gfm-farm/): "
curl -s -o /dev/null -w "%{http_code}" http://localhost/gfm-farm/ 2>&1
echo ""
echo -n "GFM IoT ใหม่ (/gfm-iot): "
curl -s -o /dev/null -w "%{http_code}" http://localhost/gfm-iot 2>&1
echo ""
echo -n "GFM IoT API (/gfm-iot/api/nodes): "
curl -s -o /dev/null -w "%{http_code}" http://localhost/gfm-iot/api/nodes 2>&1
echo ""
echo -n "Diabetes (/diabetes/): "
curl -s -o /dev/null -w "%{http_code}" http://localhost/diabetes/ 2>&1
echo ""
echo -n "Knee (/knee/): "
curl -s -o /dev/null -w "%{http_code}" http://localhost/knee/ 2>&1
echo ""
echo -n "HTTPS GFM IoT: "
curl -sk -o /dev/null -w "%{http_code}" https://localhost/gfm-iot 2>&1
echo ""
echo ""
echo "=== Done! ==="
echo "ระบบเก่า: https://ced.nrru.ac.th/gfm-farm/"
echo "ระบบใหม่: https://ced.nrru.ac.th/gfm-iot"
