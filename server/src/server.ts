import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { ENV } from './config/env';
import { RequestService } from './services/request.service';
import { EngagementService } from './services/engagement.service';

const app = createApp();

let server: any;

async function bootstrap() {
  try {
    await connectDatabase();

    server = app.listen(ENV.PORT, () => {
      console.log(`[Server] API server running on port ${ENV.PORT} in ${ENV.NODE_ENV} mode`);
      console.log(`[Server] Health check: http://localhost:${ENV.PORT}/health`);
      console.log(`[Server] API root: http://localhost:${ENV.PORT}/api/v1`);
    });

    // Schedule background maintenance intervals (Request expiry & engagement monitoring)
    // Run once at startup, then periodically
    const runJobs = async () => {
      try {
        const expiredCount = await RequestService.processExpiredRequests();
        if (expiredCount > 0) {
          console.log(`[Jobs] Processed and expired ${expiredCount} overdue requests.`);
        }
        await EngagementService.runEngagementAudit();
      } catch (err) {
        console.error('[Jobs] Background maintenance error:', err);
      }
    };

    // Run initial cycle after 5 seconds
    setTimeout(runJobs, 5000);
    // Recurring maintenance every 10 minutes
    setInterval(runJobs, 10 * 60 * 1000);

  } catch (error) {
    console.error('[Server] Fatal startup error:', error);
    process.exit(1);
  }
}

// Graceful shutdown handling
const shutdown = async (signal: string) => {
  console.log(`[Server] Received ${signal}, closing server gracefully...`);
  if (server) {
    server.close(async () => {
      console.log('[Server] HTTP server closed.');
      await disconnectDatabase();
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

bootstrap();
