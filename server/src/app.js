import express from 'express';
import routes from './routes/applicationRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
app.use(express.json());
app.use('/api/applications', routes);
app.use(errorHandler);
export default app;