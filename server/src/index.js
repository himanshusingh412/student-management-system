import mongoose from 'mongoose';
import { createApp } from './app.js';
import { loadConfig } from './config.js';

try {
  const config = loadConfig();
  await mongoose.connect(config.mongoUri);
  console.log('MongoDB connected');
  const server = createApp(config).listen(config.port, () => {
    console.log(`Server running at http://localhost:${config.port}`);
  });

  // Render sends SIGTERM before replacing the app; finish open requests first
  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.once(signal, () => {
      server.close(async () => {
        await mongoose.disconnect();
        process.exit(0);
      });
      server.closeIdleConnections();
    });
  }
} catch (err) {
  console.error('Could not start:', err.message);
  process.exit(1);
}
