import { ActivityLog } from '../models/ActivityLog.js';
import { Event } from '../models/Event.js';
import { initialEvents } from '../data/seedData.js';
import { checkDBConnection } from '../config/db.js';

// Never serialize arbitrary database fields to the public event endpoints.
const publicFields = [
  'slug', 'name', 'code', 'category', 'tagline', 'description', 'fullDescription',
  'registrationType', 'minTeamSize', 'maxTeamSize', 'registrationOpen',
  'registrationDeadline', 'brochure', 'icon', 'venue', 'date', 'prizePool',
];
function publicEvent(event) {
  const output = {};
  for (const key of publicFields) {
    const value = event[key];
    if (['string', 'boolean', 'number'].includes(typeof value) || value instanceof Date) {
      output[key] = value;
    }
  }
  if (event._id && /^[a-f0-9]{24}$/i.test(String(event._id))) output._id = String(event._id);
  return output;
}

/**
 * Syncs MongoDB events collection with the 8 current Srijan 2026 events
 * while preserving any admin-customized date, venue, or registrationOpen flags.
 */
export const syncEventsWithSeed = async () => {
  if (!checkDBConnection()) return;
  try {
    await Promise.all(
      initialEvents.map((evt) =>
        Event.findOneAndUpdate(
          { slug: evt.slug },
          {
            $set: {
              name: evt.name,
              code: evt.code,
              category: evt.category,
              tagline: evt.tagline,
              description: evt.description,
              fullDescription: evt.fullDescription,
              registrationType: evt.registrationType,
              brochure: evt.brochure,
              icon: evt.icon,
            },
            $setOnInsert: {
              prizePool: evt.prizePool,
              maxTeamSize: evt.maxTeamSize,
              minTeamSize: evt.minTeamSize,
              registrationOpen: evt.registrationOpen ?? true,
              date: evt.date || 'To be announced',
              venue: evt.venue || 'To be announced',
            },
          },
          { upsert: true, returnDocument: 'after' }
        )
      )
    );
    console.log('🌱 [MongoDB] Synced 8 Srijan 2026 events in database.');
  } catch (err) {
    console.warn('⚠️ [MongoDB] Event sync warning:', 'sync failed');
  }
};

/**
 * Get all events (auto-seeds/syncs if database is empty or outdated)
 */
export const getEvents = async (req, res, next) => {
  try {
    if (!checkDBConnection()) {
      return res.status(200).json({
        success: true,
        source: 'static',
        count: initialEvents.length,
        data: initialEvents.map(publicEvent),
      });
    }

    const canonicalSlugs = initialEvents.map((e) => e.slug);
    let events = await Event.find({ slug: { $in: canonicalSlugs } })
      .sort({ slug: 1 })
      .lean();

    if (!events || events.length < initialEvents.length) {
      await syncEventsWithSeed();
      events = await Event.find({ slug: { $in: canonicalSlugs } })
        .sort({ slug: 1 })
        .lean();
    }

    res.status(200).json({
      success: true,
      source: 'database',
      count: events.length,
      data: events.map(publicEvent),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single event by slug, code, or ID
 */
export const getEventById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const lowerId = id.toLowerCase();

    if (!checkDBConnection()) {
      const fallback = initialEvents.find(
        (e) => e.slug === lowerId || e.slug === `event-${lowerId}` || e.code?.toLowerCase() === lowerId
      );

      if (!fallback) {
        return res.status(404).json({ success: false, message: `Event "${id}" not found.` });
      }
      return res.status(200).json({ success: true, source: 'static', data: publicEvent(fallback) });
    }

    const query = {
      $or: [{ slug: lowerId }, { slug: `event-${lowerId}` }, { code: id.toUpperCase() }],
    };

    if (/^[0-9a-fA-F]{24}$/.test(id)) {
      query.$or.push({ _id: id });
    }

    const event = await Event.findOne(query).lean();

    if (!event) {
      return res.status(404).json({ success: false, message: `Event "${id}" not found.` });
    }

    res.status(200).json({ success: true, data: publicEvent(event) });
  } catch (error) {
    next(error);
  }
};

/**
 * Update event configuration (admin only)
 */
export const updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const allowed = ['date','venue','prizePool','registrationDeadline','registrationOpen','minTeamSize','maxTeamSize'];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([k]) => allowed.includes(k)));
    if (!Object.keys(updates).length || Object.entries(updates).some(([k,v]) =>
      k === 'registrationOpen' ? typeof v !== 'boolean' :
      k.endsWith('TeamSize') ? !Number.isInteger(v) || v < 1 || v > 31 :
      typeof v !== 'string' && !(k === 'registrationDeadline' && v === null))) {
      return res.status(400).json({ success: false, message: 'Invalid event fields.' });
    }

    if (!checkDBConnection()) return res.status(503).json({ success: false, message: 'Unavailable' });

    const query = {
      $or: [{ slug: id.toLowerCase() }, { slug: `event-${id.toLowerCase()}` }, { code: id.toUpperCase() }],
    };
    if (/^[0-9a-fA-F]{24}$/.test(id)) {
      query.$or.push({ _id: id });
    }

    const updated = await Event.findOneAndUpdate(query, { $set: updates }, { returnDocument: 'after', runValidators: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: `Event "${id}" not found.` });
    }

    await ActivityLog.create({ adminId: req.admin._id, adminName: 'Administrator',
      action: 'EVENT_UPDATE', details: 'Event ' + updated._id + ' fields ' + Object.keys(updates).join(', ') });
    res.status(200).json({
      success: true,
      message: 'Event updated successfully.',
      data: publicEvent(updated),
    });
  } catch (error) {
    next(error);
  }
};
