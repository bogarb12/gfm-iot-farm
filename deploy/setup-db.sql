CREATE DATABASE IF NOT EXISTS GFM_IoT_farm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'gfm_iot_user'@'localhost' IDENTIFIED BY 'gfm_iot_2569';
GRANT ALL PRIVILEGES ON GFM_IoT_farm.* TO 'gfm_iot_user'@'localhost';
FLUSH PRIVILEGES;
