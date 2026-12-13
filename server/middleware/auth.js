import { createHash, randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { Admin } from '../models/Admin.js';

export const sessionHash = token => createHash('sha256').update(token).digest('hex');
const secret = () => {
  const key = process.env.JWT_SECRET;
  if (!key || key.length < 32) throw new Error('JWT signing unavailable');
  return key;
};
const claims = { issuer: 'srijan', audience: 'srijan-admin' };

/**
 * Generate JWT token for an admin
 */
export const generateToken = (adminId) => {
  return jwt.sign({ id: adminId }, secret(), { ...claims, jwtid: randomUUID(), algorithm: 'HS256', expiresIn: '15m' });
};

/**
 * Middleware: Protect routes — requires valid JWT
 */
export const protect = async (req, res, next) => {
  let token;

  if (/^Bearer [A-Za-z0-9._-]+$/.test(req.headers.authorization || '')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized. Please log in.',
    });
  }

  try {
    const decoded = jwt.verify(token, secret(), { ...claims, algorithms: ['HS256'], maxAge: '15m' });
    if (!decoded.exp || !/^[a-f0-9]{24}$/i.test(decoded.id)) throw new Error('Invalid claims');
    const admin = await Admin.findById(decoded.id).select('-password +sessionHash');

    if (!admin || !admin.isActive || !process.env.ADMIN_EMAIL ||
        admin.email !== process.env.ADMIN_EMAIL.trim().toLowerCase() || admin.sessionHash !== sessionHash(token)) {
      return res.status(401).json({
        success: false,
        message: 'Admin account not found or deactivated.',
      });
    }

    req.admin = admin;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token is invalid or expired.',
    });
  }
};

/**
 * Middleware: Restrict to super_admin role only
 */
export const superAdminOnly = (req, res, next) => {
  if (req.admin?.role !== 'super_admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super admin privileges required.',
    });
  }
  next();
};
