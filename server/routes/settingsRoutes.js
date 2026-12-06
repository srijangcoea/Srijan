import express from 'express';
import { getRegistrationSettings } from '../controllers/settingsController.js';

const router = express.Router();

// Public registration control status endpoint
router.get('/registration', getRegistrationSettings);

export default router;
