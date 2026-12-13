// Container hostnames are not necessarily routable from Railway's public network.
if (process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_SERVICE_ID) {
  process.env.HOSTNAME = '0.0.0.0';
}
await import('../.next/standalone/server.js');
