// Run with mongosh against the intended application database as a migration user.
db.admins.createIndex({ email: 1 }, { unique: true, sparse: true });
db.events.createIndex({ slug: 1 }, { unique: true });
db.sitesettings.createIndex({ key: 1 }, { unique: true });
db.attendances.createIndex({ registrationId: 1 }, { unique: true });
db.registrations.createIndex({ registrationId: 1 }, { unique: true });
db.registrations.createIndex({ eventId: 1, participantEmails: 1 }, {
  name: 'unique_event_participants', unique: true,
  partialFilterExpression: { participantEmails: { $exists: true } },
});
