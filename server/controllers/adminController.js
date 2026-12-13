import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { generateToken, sessionHash } from '../middleware/auth.js';
import { checkDBConnection } from '../config/db.js';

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

    const { email, password } = req.body;
    const deny = () => res.status(401).json({ success: false, message: 'Invalid login.' });
    if (typeof password !== 'string' || !password || Buffer.byteLength(password) > 72) return deny();
    const allowed = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const hash = process.env.ADMIN_PASSWORD_HASH;
    if (!allowed || !hash) return deny();
    if (email !== undefined && (typeof email !== 'string' || email.trim().toLowerCase() !== allowed)) {
      return deny();
    }
    const valid = await bcrypt.compare(password, hash);
    if (!valid) return deny();
    const admin = await Admin.findOne({ email: allowed, isActive: true, role: 'super_admin' });
    if (!admin?.isActive || admin.role !== 'super_admin') return deny();
    const token = generateToken(admin._id);
    const used = await Admin.updateOne({
      _id: admin._id, email: allowed, isActive: true, role: 'super_admin',
    }, { $set: { sessionHash: sessionHash(token), lastLogin: new Date() } });
    if (!used.modifiedCount) return deny();


    // Log the action
    await ActivityLog.create({
      adminId: admin._id,
      adminName: 'Administrator',
      action: 'LOGIN',
      details: 'Administrator logged in',
    });


    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        admin: admin.toJSON(),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Request failed.' });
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

export const logoutAdmin = async (req, res, next) => {
  try {
    await Admin.updateOne({ _id: req.admin._id, sessionHash: req.admin.sessionHash },
      { $unset: { sessionHash: 1 } });
    res.sendStatus(204);
  } catch (error) { next(error); }
};
