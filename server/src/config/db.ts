import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer: MongoMemoryServer | null = null;

export async function connectDatabase(): Promise<void> {
  const configuredUri = process.env.MONGO_URI?.trim();

  if (configuredUri && configuredUri !== 'memory') {
    await mongoose.connect(configuredUri);
    console.log('Connected to MongoDB');
    return;
  }

  memoryServer = await MongoMemoryServer.create();
  const uri = memoryServer.getUri();
  await mongoose.connect(uri);
  console.log('Connected to in-memory MongoDB instance');
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
  }
}
