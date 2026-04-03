#!/bin/bash
sudo sed -i '/# Default Location/r /home/ubuntu/gfm-iot-farm/deploy/nginx-gfm-farm.conf' /etc/nginx/sites-enabled/procurement
sudo nginx -t && sudo systemctl reload nginx
