import app from './app.js';
import { connectDb } from './config/db.js';

const port = process.env.PORT || 5000;
try {
  await connectDb(process.env.MONGO_URI);
  app.listen(port, () => console.log(`API on http://localhost:${port}`));
} catch (err) {
  console.error('Could not start:', err.message);
  process.exit(1);
}