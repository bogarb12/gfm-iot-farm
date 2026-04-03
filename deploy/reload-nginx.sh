#!/bin/bash
sudo cp /home/ubuntu/gfm-iot-farm/deploy/procurement-full.conf /etc/nginx/sites-enabled/procurement
sudo fuser -k 80/tcp 2>/dev/null
sleep 1
sudo nginx -t && sudo systemctl start nginx
echo "Done! nginx status:"
sudo systemctl status nginx --no-pager | head -5
