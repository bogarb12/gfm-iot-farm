#!/bin/bash
echo "=== Copying updated config to sites-enabled ==="
sudo cp /etc/apache2/sites-available/ced.nrru.ac.th.conf /etc/apache2/sites-enabled/ced.nrru.ac.th.conf

echo "=== Verifying port 3100 in config ==="
grep "gfm-farm" /etc/apache2/sites-enabled/ced.nrru.ac.th.conf

echo "=== Restarting Apache ==="
sudo systemctl restart apache2

echo "=== Testing ==="
sleep 1
echo -n "/gfm-farm/ header: "
curl -sI http://localhost/gfm-farm/ 2>&1 | head -2
echo ""
echo -n "/gfm-farm/api/nodes: "
curl -s http://localhost/gfm-farm/api/nodes 2>&1 | head -80
echo ""
echo -n "/diabetes/: "
curl -s -o /dev/null -w "%{http_code}" http://localhost/diabetes/ 2>&1
echo ""
echo -n "/knee/: "
curl -s -o /dev/null -w "%{http_code}" http://localhost/knee/ 2>&1
echo ""
echo "Done!"
