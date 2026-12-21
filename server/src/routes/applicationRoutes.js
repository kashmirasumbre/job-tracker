import { Router } from 'express';
import * as c from '../controllers/applicationController.js';

const router = Router();
router.get('/stats', c.stats);
router.route('/').get(c.list).post(c.create);
router.route('/:id').get(c.getOne).patch(c.update).delete(c.remove);
export default router;