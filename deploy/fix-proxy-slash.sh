#!/bin/bash
echo "=== Fixing ProxyPass to handle both /gfm-farm and /gfm-farm/ ==="
sudo sed -i 's|ProxyPass /gfm-farm/ http://127.0.0.1:3100/gfm-farm/|ProxyPass /gfm-farm http://127.0.0.1:3100/gfm-farm|g' /etc/apache2/sites-available/ced.nrru.ac.th.conf
sudo sed -i 's|ProxyPassReverse /gfm-farm/ http://127.0.0.1:3100/gfm-farm/|ProxyPassReverse /gfm-farm http://127.0.0.1:3100/gfm-farm|g' /etc/apache2/sites-available/ced.nrru.ac.th.conf
sudo cp /etc/apache2/sites-available/ced.nrru.ac.th.conf /etc/apache2/sites-enabled/ced.nrru.ac.th.conf

echo "=== Verify ==="
grep "gfm-farm" /etc/apache2/sites-enabled/ced.nrru.ac.th.conf

echo "=== Restart Apache ==="
sudo systemctl restart apache2
sleep 1

echo "=== Test ==="
echo -n "/gfm-farm (no slash): "
curl -s -o /dev/null -w "%{http_code}" http://localhost/gfm-farm 2>&1
echo ""
echo -n "/gfm-farm/ (slash): "
curl -s -o /dev/null -w "%{http_code}" http://localhost/gfm-farm/ 2>&1
echo ""
echo -n "/gfm-farm/api/nodes: "
curl -s -o /dev/null -w "%{http_code}" http://localhost/gfm-farm/api/nodes 2>&1
echo ""
echo -n "HTTPS /gfm-farm: "
curl -sk -o /dev/null -w "%{http_code}" https://localhost/gfm-farm 2>&1
echo ""
echo "Done!"
