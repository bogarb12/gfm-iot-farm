module.exports = {
  apps: [
    {
      name: "gfm-iot-farm",
      script: "node_modules/.bin/next",
      args: "start -p 3100",
      cwd: "/home/ubuntu/gfm-iot-farm",
      env: {
        NODE_ENV: "production",
        PORT: 3100,
      },
      instances: 1,
      autorestart: true,
      max_memory_restart: "500M",
    },
  ],
};
