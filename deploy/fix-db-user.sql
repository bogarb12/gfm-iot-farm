DROP USER IF EXISTS 'gfm_iot_user'@'localhost';
CREATE USER 'gfm_iot_user'@'localhost' IDENTIFIED WITH mysql_native_password BY 'gfm_iot_2569';
GRANT ALL PRIVILEGES ON GFM_IoT_farm.* TO 'gfm_iot_user'@'localhost';
FLUSH PRIVILEGES;
