import { registrationFields, recentSummary } from '../utils/privacy.js';
import { Registration } from '../models/Registration.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { checkDBConnection } from '../config/db.js';

/**
 * PATCH /api/admin/registrations/:id/status
 * Update registration status (confirm, reject, cancel)
 */
export const updateRegistrationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;
    const validStatuses = ['confirmed', 'cancelled', 'rejected', 'pending'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    if (status === 'rejected' && !rejectionReason?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Rejection reason is required when rejecting a registration.',
      });
    }

    const update = { status };
    if (status === 'rejected') {
      update.rejectionReason = rejectionReason.trim();
    }

    const reg = await Registration.findByIdAndUpdate(id, update, { returnDocument: 'after' }).select(registrationFields).lean();

    if (!reg) {
      return res.status(404).json({ success: false, message: 'Registration not found.' });
    }

    // Log the action
    await ActivityLog.create({
      adminId: req.admin._id,
      adminName: 'Administrator',
      action: `STATUS_CHANGE_${status.toUpperCase()}`,
      registrationId: reg.registrationId,
      details: 'Registration status changed to ' + status,
    });

    res.status(200).json({
      success: true,
      message: `Registration ${reg.registrationId} status updated to "${status}".`,
      data: reg,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Request failed.' });
  }
};

/**
 * POST /api/admin/registrations/bulk-status
 * Bulk status update
 */
export const bulkUpdateStatus = async (req, res) => {
  try {
    const { ids, status, rejectionReason } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'No registration IDs provided.' });
    }

    const validStatuses = ['confirmed', 'cancelled', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    const update = { status };
    if (status === 'rejected' && rejectionReason) {
      update.rejectionReason = rejectionReason.trim();
    }

    const result = await Registration.updateMany({ _id: { $in: ids } }, update);

    // Log the bulk action
    await ActivityLog.create({
      adminId: req.admin._id,
      adminName: 'Administrator',
      action: `BULK_${status.toUpperCase()}`,
      details: `Bulk ${status} applied to ${result.modifiedCount} registrations`,
    });

    res.status(200).json({
      success: true,
      message: `${result.modifiedCount} registrations updated to "${status}".`,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Request failed.' });
  }
};

/**
 * DELETE /api/admin/registrations/bulk-delete
 * Bulk delete registrations
 */
export const bulkDeleteRegistrations = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'No IDs provided.' });
    }

    const result = await Registration.deleteMany({ _id: { $in: ids } });

    await ActivityLog.create({
      adminId: req.admin._id,
      adminName: 'Administrator',
      action: 'BULK_DELETE',
      details: `Deleted ${result.deletedCount} registrations`,
    });

    res.status(200).json({
      success: true,
      message: `${result.deletedCount} registrations deleted.`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Request failed.' });
  }
};

/**
 * GET /api/admin/registrations/dashboard
 * Full dashboard stats
 */
export const getDashboardStats = async (req, res) => {
  try {
    if (!checkDBConnection()) {
      return res.status(503).json({ success: false, message: 'Database not connected.' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalRegistrations,
      confirmedCount,
      cancelledCount,
      pendingCount,
      registrationsToday,
      participantCounts,
      recent,
      eventStats,
      timelineData,
    ] = await Promise.all([
      Registration.countDocuments(),
      Registration.countDocuments({ status: 'confirmed' }),
      Registration.countDocuments({ status: { $in: ['cancelled', 'rejected'] } }),
      Registration.countDocuments({ status: 'pending' }),
      Registration.countDocuments({ createdAt: { $gte: today } }),
      Registration.aggregate([{ $group: { _id: null, total: { $sum: {
        $add: [1, { $size: { $ifNull: ['$members', []] } }],
      } } } }]),
      Registration.find().select('registrationId eventName eventCode eventId createdAt teamName registrationType status teamLeader.name teamLeader.email participant.name participant.email')
        .sort({ createdAt: -1 }).limit(10).lean(),
      Registration.aggregate([
        {
          $group: {
            _id: '$eventId',
            eventName: { $first: '$eventName' },
            count: { $sum: 1 },
            confirmed: {
              $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] },
            },
            cancelled: {
              $sum: { $cond: [{ $in: ['$status', ['cancelled', 'rejected']] }, 1, 0] },
            },
          },
        },
        { $sort: { count: -1 } },
      ]),
      Registration.aggregate([
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 30 },
      ]),
    ]);

    const totalParticipants = participantCounts[0]?.total || 0;
    const recentRegistrations = recent.map(recentSummary);

    res.status(200).json({
      success: true,
      data: {
        kpi: {
          totalRegistrations,
          totalParticipants,
          confirmed: confirmedCount,
          pending: pendingCount,
          rejected: cancelledCount,
          registrationsToday,
        },
        eventStats,
        timelineData: timelineData.map((d) => ({
          date: d._id,
          count: d.count,
        })),
        recentRegistrations,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Request failed.' });
  }
};
