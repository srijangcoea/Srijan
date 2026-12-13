import express from 'express';
import { getEvents, getEventById, updateEvent } from '../controllers/eventController.js';
import { protect, superAdminOnly } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, superAdminOnly);

router.get('/', getEvents);
router.get('/:id', getEventById);
router.put('/:id', updateEvent);
router.patch('/:id', updateEvent);

export default router;
