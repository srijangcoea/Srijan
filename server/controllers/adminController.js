import { Admin } from '../models/Admin.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { generateToken } from '../middleware/auth.js';
import { checkDBConnection } from '../config/db.js';

const DEFAULT_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'srijan.gcoea@gmail.com').toLowerCase().trim();
const DEFAULT_ADMIN_PASSWORD = '3113';

/**
 * Ensures a super_admin account exists with the configured Srijan email and password.
 */
export const ensureDefaultAdmin = async () => {
  try {
    let admin = await Admin.findOne({ email: DEFAULT_ADMIN_EMAIL });

    if (!admin) {
      admin = await Admin.findOne({ role: 'super_admin' });
    }

    if (!admin) {
      await Admin.create({
        name: 'Srijan Admin',
        email: DEFAULT_ADMIN_EMAIL,
        password: DEFAULT_ADMIN_PASSWORD,
        role: 'super_admin',
        isActive: true,
        assignedEvents: [],
      });
      console.log('🔐 [Auth] Initialized super_admin account.');
      return;
    }

    const emailMismatch = admin.email !== DEFAULT_ADMIN_EMAIL;
    const roleMismatch = admin.role !== 'super_admin';
    const inactive = admin.isActive === false;
    const passwordMismatch = !(await admin.comparePassword(DEFAULT_ADMIN_PASSWORD));

    if (emailMismatch || roleMismatch || inactive || passwordMismatch) {
      admin.email = DEFAULT_ADMIN_EMAIL;
      admin.role = 'super_admin';
      admin.isActive = true;
      if (passwordMismatch) {
        admin.password = DEFAULT_ADMIN_PASSWORD;
      }
      await admin.save();
      console.log('🔐 [Auth] Synced super_admin credentials.');
    }
  } catch (err) {
    console.warn('⚠️ [Auth] Admin initialization check warning:', err.message);
  }
};

/**
 * POST /api/admin/login
 */
export const loginAdmin = async (req, res) => {
  try {
    if (!checkDBConnection()) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected. Please try again shortly.',
      });
    }

    const { email, userId, password } = req.body;
    const identifier = (email || userId || DEFAULT_ADMIN_EMAIL).toLowerCase().trim();
    const cleanPassword = typeof password === 'string' ? password.trim() : '';

    if (!cleanPassword) {
      return res.status(400).json({
        success: false,
        message: 'Access code is required.',
      });
    }

    let admin = await Admin.findOne({
      $or: [{ email: identifier }, { userId: identifier }],
    });

    if (identifier === DEFAULT_ADMIN_EMAIL && (!admin || (cleanPassword === DEFAULT_ADMIN_PASSWORD && !(await admin.comparePassword(cleanPassword))))) {
      await ensureDefaultAdmin();
      admin = await Admin.findOne({ email: DEFAULT_ADMIN_EMAIL });
    }

    if (!admin || !(await admin.comparePassword(cleanPassword))) {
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
