import { loginLimit, exportLimit } from '../middleware/security.js';
import express from 'express';
import { loginAdmin, logoutAdmin, getAdminProfile } from '../controllers/adminController.js';
import {
  updateRegistrationStatus,
  bulkUpdateStatus,
  bulkDeleteRegistrations,
  getDashboardStats,
} from '../controllers/adminRegistrationController.js';
import {
  markAttendance,
  getAttendance,
  getAttendanceStats,
} from '../controllers/attendanceController.js';
import { getAdminRegistrationSettings, updateRegistrationSettings } from '../controllers/settingsController.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { protect, superAdminOnly } from '../middleware/auth.js';

const router = express.Router();

// ─── Public ────────────────────────────────────────────
router.post('/login', loginLimit, loginAdmin);

// ─── Protected (requires JWT) ──────────────────────────
router.use(protect, superAdminOnly);

router.post('/logout', logoutAdmin);
// Recheck the live session and persist an audit entry before browser exports.
router.post('/exports', exportLimit, async (req, res, next) => {
  const { format, report, count } = req.body;
  const reports = ['registration','participant','event','team','attendance','certificate'];
  if (!['xlsx','pdf'].includes(format) || !reports.includes(report) ||
      !Number.isSafeInteger(count) || count < 1 || count > 1000000) {
    return res.status(400).json({ success: false, message: 'Invalid report.' });
  }
  try {
    await ActivityLog.create({ adminId: req.admin._id, adminName: 'Administrator',
      action: 'EXPORT_AUTHORIZED', details: [format, report, 'requested rows', count].join(' ') });
    res.json({ success: true });
  } catch (error) { next(error); }
});

router.get('/me', getAdminProfile);

// Dashboard
router.get('/dashboard', getDashboardStats);

// Registration management
router.patch('/registrations/:id/status', updateRegistrationStatus);
router.post('/registrations/bulk-status', bulkUpdateStatus);
router.post('/registrations/bulk-delete', bulkDeleteRegistrations);

// Attendance
router.post('/attendance/mark', markAttendance);
router.get('/attendance', getAttendance);
router.get('/attendance/stats', getAttendanceStats);

// Registration Control Settings
router.get('/settings/registration', getAdminRegistrationSettings);
router.patch('/settings/registration', updateRegistrationSettings);

// Activity log
router.get('/activity-log', async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [logs, total] = await Promise.all([
      ActivityLog.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      ActivityLog.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      count: logs.length,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      data: logs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Request failed.' });
  }
});

export default router;
