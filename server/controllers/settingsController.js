import { SiteSettings, DEFAULT_CLOSURE_MESSAGE } from '../models/SiteSettings.js';
import { Event } from '../models/Event.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { checkDBConnection } from '../config/db.js';

const SETTINGS_KEY = 'registration_control';

/**
 * Helper to fetch or initialize the registration control settings document.
 */
export const getOrCreateRegistrationSettings = async () => {
  if (!checkDBConnection()) {
    return {
      key: SETTINGS_KEY,
      registrationOpen: true,
      closureMessage: DEFAULT_CLOSURE_MESSAGE,
      updatedAt: new Date().toISOString(),
    };
  }

  let settings = await SiteSettings.findOne({ key: SETTINGS_KEY }).lean();
  if (!settings) {
    const created = await SiteSettings.create({
      key: SETTINGS_KEY,
      registrationOpen: true,
      closureMessage: DEFAULT_CLOSURE_MESSAGE,
    });
    settings = created.toObject();
  }
  return settings;
};

/**
 * GET /api/settings/registration
 * Public endpoint returning live registration open/close status and closure message.
 */
export const getRegistrationSettings = async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    const settings = await getOrCreateRegistrationSettings();

    res.status(200).json({
      success: true,
      data: {
        registrationOpen: settings.registrationOpen !== false,
        closureMessage: settings.closureMessage || DEFAULT_CLOSURE_MESSAGE,
        updatedBy: settings.updatedBy || null,
        updatedAt: settings.updatedAt || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/admin/settings/registration
 * Admin-only endpoint to open/close registrations and update the closure message.
 */
export const updateRegistrationSettings = async (req, res, next) => {
  try {
    if (!checkDBConnection()) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected.',
      });
    }

    const { registrationOpen, closureMessage } = req.body;
    const updateFields = {
      updatedBy: req.admin?.name || req.admin?.email || 'Admin',
    };

    if (typeof registrationOpen === 'boolean') {
      updateFields.registrationOpen = registrationOpen;
    }

    if (typeof closureMessage === 'string') {
      const trimmed = closureMessage.trim();
      updateFields.closureMessage = trimmed || DEFAULT_CLOSURE_MESSAGE;
    }

    const updated = await SiteSettings.findOneAndUpdate(
      { key: SETTINGS_KEY },
      {
        $set: updateFields,
        $setOnInsert: { key: SETTINGS_KEY },
      },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    // When opening registrations globally, ensure all events are also open
    if (registrationOpen === true) {
      await Event.updateMany({}, { $set: { registrationOpen: true } });
    }

    const actionLabel =
      typeof registrationOpen === 'boolean'
        ? registrationOpen
          ? 'OPEN_REGISTRATION'
          : 'CLOSE_REGISTRATION'
        : 'UPDATE_REGISTRATION_MESSAGE';

    try {
      if (req.admin?._id) {
        await ActivityLog.create({
          adminId: req.admin._id,
          adminName: req.admin.name || req.admin.email || 'Admin',
          action: actionLabel,
          details: `Registration status set to ${updated.registrationOpen ? 'OPEN' : 'CLOSED'} — Message: "${updated.closureMessage}"`,
        });
      }
    } catch (logErr) {
      console.warn('ActivityLog warning:', logErr.message);
    }

    res.status(200).json({
      success: true,
      message: `Registrations are now ${updated.registrationOpen ? 'OPEN' : 'CLOSED'}.`,
      data: {
        registrationOpen: updated.registrationOpen,
        closureMessage: updated.closureMessage,
        updatedBy: updated.updatedBy,
        updatedAt: updated.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};
