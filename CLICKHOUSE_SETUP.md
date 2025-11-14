# ClickHouse Connection Setup Guide

This guide explains how to properly connect your Encore events service to ClickHouse.

## Prerequisites

1. **ClickHouse Cloud Account**: Sign up at https://clickhouse.cloud
2. **ClickHouse Service**: Create a new service in ClickHouse Cloud
3. **Connection Credentials**: Get your connection details from the ClickHouse Cloud dashboard

## Step 1: Get ClickHouse Connection Details

From your ClickHouse Cloud dashboard:

1. Navigate to your service
2. Go to the "Connection" or "Connect" tab
3. Note the following:
   - **Host**: Usually in format `xxxxx.clickhouse.cloud` or `xxxxx.clickhouse.cloud:9440`
   - **Port**: `9440` (for secure native protocol) or `8443` (for HTTPS)
   - **Database**: Usually `default` or create a new one (e.g., `analytics`)
   - **Username**: Usually `default`
   - **Password**: The password you set when creating the service

## Step 2: Set Environment Variables

### For Local Development

Create a `.env` file in the `encore-events/` directory (or set environment variables in your shell):

```bash
# ClickHouse Cloud Connection
# Format: host:port (e.g., xxxxx.clickhouse.cloud:9440)
# For ClickHouse Cloud, use port 9440 for native protocol
CLICKHOUSE_HOST=your-host.clickhouse.cloud:9440
CLICKHOUSE_USER=default
CLICKHOUSE_PASSWORD=your-password-here
CLICKHOUSE_DATABASE=analytics

# Convex (for API key validation)
CONVEX_URL=https://your-convex-deployment.convex.cloud

# Convex Webhook (for real-time updates - optional)
CONVEX_WEBHOOK_URL=https://your-convex-deployment.convex.cloud
```

**Important Notes:**

- The `CLICKHOUSE_HOST` should include the port (e.g., `:9440` for secure native protocol)
- ClickHouse Cloud uses TLS by default, which the client handles automatically
- If you don't specify a port, the client defaults to port 9000 (unencrypted), which won't work with ClickHouse Cloud

### For Encore Cloud Deployment

Set environment variables in your Encore Cloud dashboard:

1. Go to your Encore app dashboard
2. Navigate to "Environment Variables" or "Secrets"
3. Add the following variables:
   - `CLICKHOUSE_HOST`
   - `CLICKHOUSE_USER`
   - `CLICKHOUSE_PASSWORD`
   - `CLICKHOUSE_DATABASE`
   - `CONVEX_URL`
   - `CONVEX_WEBHOOK_URL` (optional)

You can also use Encore's secrets management:

```bash
encore secret set --type secret CLICKHOUSE_HOST
encore secret set --type secret CLICKHOUSE_USER
encore secret set --type secret CLICKHOUSE_PASSWORD
encore secret set --type secret CLICKHOUSE_DATABASE
```

## Step 3: Run Database Migrations

Before your application can store events, you need to create the database schema in ClickHouse.

### Option A: Using ClickHouse Client (Recommended)

1. **Install ClickHouse Client** (if not already installed):

   ```bash
   # macOS
   brew install clickhouse

   # Or download from: https://clickhouse.com/docs/en/internals/cli
   ```

2. **Connect to ClickHouse Cloud**:

   ```bash
   clickhouse-client \
     --host your-host.clickhouse.cloud \
     --port 9440 \
     --secure \
     --user default \
     --password your-password \
     --database analytics
   ```

3. **Run migrations**:

   ```bash
   # From the encore-events directory
   clickhouse-client \
     --host your-host.clickhouse.cloud \
     --port 9440 \
     --secure \
     --user default \
     --password your-password \
     --database analytics \
     < migrations/001_events_table.sql

   clickhouse-client \
     --host your-host.clickhouse.cloud \
     --port 9440 \
     --secure \
     --user default \
     --password your-password \
     --database analytics \
     < migrations/002_materialized_views.sql
   ```

### Option B: Using ClickHouse Cloud Web Console

1. Go to your ClickHouse Cloud service dashboard
2. Click on "SQL Console" or "Query"
3. Copy and paste the contents of `migrations/001_events_table.sql`
4. Execute the query
5. Repeat for `migrations/002_materialized_views.sql`

### Option C: Create Database First (if using custom database name)

If you're using a database name other than `default`, create it first:

```sql
CREATE DATABASE IF NOT EXISTS analytics;
```

Then run the migrations as described above.

## Step 4: Verify Connection

### Test Locally

1. **Start Encore dev server**:

   ```bash
   cd encore-events
   encore run
   ```

2. **Check logs** for connection errors. You should see:

   - No "failed to connect to ClickHouse" errors
   - Successful service startup

3. **Test event ingestion** (if your events service is running):
   ```bash
   curl -X POST http://localhost:4000/events/track \
     -H "Content-Type: application/json" \
     -d '{
       "api_key": "your-api-key",
       "event_name": "test_event",
       "organization_id": "org-123",
       "project_id": "proj-123",
       "team_id": "team-123",
       "session_id": "session-123",
       "properties": {"test": "value"},
       "timestamp": 1234567890
     }'
   ```

### Verify in ClickHouse

Query your ClickHouse database to verify events are being inserted:

```sql
SELECT COUNT(*) FROM events;
SELECT * FROM events ORDER BY timestamp DESC LIMIT 10;
```

## Step 5: Troubleshooting

### Connection Issues

**Error: "failed to connect to ClickHouse"**

- Verify `CLICKHOUSE_HOST` includes the port (e.g., `:9440`)
- Check that your ClickHouse Cloud service is running
- Verify credentials are correct
- Ensure your IP is whitelisted in ClickHouse Cloud (if IP restrictions are enabled)

**Error: "authentication failed"**

- Double-check `CLICKHOUSE_USER` and `CLICKHOUSE_PASSWORD`
- Ensure the user has permissions on the database

**Error: "database does not exist"**

- Create the database first: `CREATE DATABASE analytics;`
- Or use `default` database

### Migration Issues

**Error: "table already exists"**

- This is fine - the migrations use `CREATE TABLE IF NOT EXISTS`
- You can safely re-run migrations

**Error: "syntax error"**

- Ensure you're using the correct ClickHouse SQL syntax
- Check that you're connected to the right database

### Performance Issues

- **Slow queries**: Check that materialized views are being populated
- **Connection timeouts**: Increase `DialTimeout` in the client if needed
- **Batch insert failures**: Check ClickHouse Cloud service limits

## ClickHouse Cloud Specific Notes

1. **TLS/SSL**: ClickHouse Cloud requires secure connections. The Go client handles this automatically when using port 9440.

2. **IP Whitelisting**: By default, ClickHouse Cloud may restrict connections. You may need to:

   - Add your IP address in the ClickHouse Cloud dashboard
   - Or enable "Allow connections from anywhere" for development

3. **Service Limits**: Check your ClickHouse Cloud plan for:

   - Connection limits
   - Query execution time limits
   - Storage limits

4. **Monitoring**: Use the ClickHouse Cloud dashboard to monitor:
   - Query performance
   - Storage usage
   - Connection count

## Next Steps

Once connected:

1. **Test event ingestion** through your SDK or API
2. **Verify data** in ClickHouse using SQL queries
3. **Monitor performance** in ClickHouse Cloud dashboard
4. **Set up alerts** for connection issues or performance degradation

## Additional Resources

- [ClickHouse Cloud Documentation](https://clickhouse.com/docs/en/cloud/)
- [ClickHouse Go Client Documentation](https://github.com/ClickHouse/clickhouse-go)
- [Encore Environment Variables](https://encore.dev/docs/develop/config)

