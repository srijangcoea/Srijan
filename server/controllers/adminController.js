import { Admin } from '../models/Admin.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { generateToken } from '../middleware/auth.js';

const DEFAULT_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'srijan.gcoea@gmail.com').toLowerCase().trim();
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Srijan@2026';

/**
 * Ensures a super_admin account exists with the configured Srijan email and password.
 */
export const ensureDefaultAdmin = async () => {
  try {
    const existingSuperAdmin = await Admin.findOne({ role: 'super_admin' });

    if (!existingSuperAdmin) {
      await Admin.create({
        name: 'Srijan Admin',
        email: DEFAULT_ADMIN_EMAIL,
        password: DEFAULT_ADMIN_PASSWORD,
        role: 'super_admin',
        assignedEvents: [],
      });
      console.log('🔐 [Auth] Initialized super_admin account.');
      return;
    }

    const emailMismatch = existingSuperAdmin.email !== DEFAULT_ADMIN_EMAIL;
    const passwordMismatch = !(await existingSuperAdmin.comparePassword(DEFAULT_ADMIN_PASSWORD));

    if (emailMismatch || passwordMismatch) {
      existingSuperAdmin.email = DEFAULT_ADMIN_EMAIL;
      existingSuperAdmin.password = DEFAULT_ADMIN_PASSWORD;
      await existingSuperAdmin.save();
      console.log('🔐 [Auth] Updated super_admin credentials.');
    }
  } catch (err) {
    console.warn('⚠️ [Auth] Admin initialization check skipped:', err.message);
  }
};

/**
 * POST /api/admin/login
 */
export const loginAdmin = async (req, res) => {
  try {
    const { email, userId, password } = req.body;
    const identifier = (email || userId || '').toLowerCase().trim();

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const admin = await Admin.findOne({
      $or: [{ email: identifier }, { userId: identifier }],
    });

    if (!admin || !(await admin.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated.',
      });
    }

    // Update last login
    admin.lastLogin = new Date();
    await admin.save();

    // Log the action
    await ActivityLog.create({
      adminId: admin._id,
      adminName: admin.name,
      action: 'LOGIN',
      details: `Admin "${admin.name}" logged in`,
    });

    const token = generateToken(admin._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        admin: admin.toJSON(),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/admin/me
 * Returns the current admin profile
 */
export const getAdminProfile = async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.admin,
  });
};

/**
 * POST /api/admin/seed
 * Initializes super_admin if none exist.
 */
export const seedAdmin = async (req, res) => {
  try {
    const existingAdmin = await Admin.findOne({ role: 'super_admin' });

    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: 'A super admin already exists.',
      });
    }

    await Admin.create({
      name: 'Srijan Admin',
      email: DEFAULT_ADMIN_EMAIL,
      password: DEFAULT_ADMIN_PASSWORD,
      role: 'super_admin',
      assignedEvents: [],
    });

    res.status(201).json({
      success: true,
      message: 'Admin account initialized.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
