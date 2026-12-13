import { SiteSettings, DEFAULT_CLOSURE_MESSAGE } from '../models/SiteSettings.js';
import { initialEvents } from '../data/seedData.js';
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
      registrationOpen: false,
      closureMessage: DEFAULT_CLOSURE_MESSAGE,
      updatedAt: new Date().toISOString(),
    };
  }

  let settings = await SiteSettings.findOne({ key: SETTINGS_KEY }).lean();
  if (!settings) {
    const created = await SiteSettings.create({
      key: SETTINGS_KEY,
      registrationOpen: false,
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
    const registrationOpen = settings.registrationOpen === true;
    const slugs = initialEvents.map(event => event.slug);
    const available = registrationOpen
      ? await Event.find({ slug: { $in: slugs }, registrationOpen: true,
          $or: [{ registrationDeadline: null }, { registrationDeadline: { $gt: new Date() } }],
        }, { _id: 0, slug: 1 }).lean()
      : [];
    const open = new Set(available.map(event => event.slug));
    res.json({ success: true, data: {
      registrationOpen,
      ...(registrationOpen ? {} : { closureMessage: settings.closureMessage || DEFAULT_CLOSURE_MESSAGE }),
      openEventIds: slugs.filter(slug => open.has(slug)),
    } });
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
      { upsert: true, returnDocument: 'after', runValidators: true }
    ).lean();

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
          adminName: 'Administrator',
          action: actionLabel,
          details: updated.registrationOpen ? 'Registration opened' : 'Registration closed',
        });
      }
    } catch (logErr) {
      console.warn('Activity log write failed');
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

export async function getAdminRegistrationSettings(req, res, next) {
  try {
    const settings = await getOrCreateRegistrationSettings();
    res.json({ success: true, data: {
      registrationOpen: settings.registrationOpen === true,
      closureMessage: settings.closureMessage || DEFAULT_CLOSURE_MESSAGE,
      updatedAt: settings.updatedAt || null,
      updatedBy: settings.updatedBy || null,
    } });
  } catch (error) { next(error); }
}
