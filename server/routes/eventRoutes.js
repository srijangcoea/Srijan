import express from 'express';
import { getEvents, getEventById, updateEvent } from '../controllers/eventController.js';
import { protect, superAdminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getEvents);
router.get('/:id', getEventById);
router.put('/:id', protect, superAdminOnly, updateEvent);
router.patch('/:id', protect, superAdminOnly, updateEvent);

export default router;
