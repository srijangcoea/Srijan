const personFields = ['name','email','phone','college','branch','department','year'];
const fields = ['registrationId','eventId','eventCode','eventName','registrationType','teamName',
  'registeredAt','createdAt','updatedAt','status','rejectionReason','termsAccepted'];
export const registrationFields = [
  ...fields, ...['participant','teamLeader','members'].flatMap(key => personFields.map(k => key + '.' + k)),
].join(' ');

export function recentSummary(row) {
  const leadKey = row.registrationType === 'team' ? 'teamLeader' : 'participant';
  const lead = row[leadKey];
  const email = lead?.email;
  return {
    _id: row._id, registrationId: row.registrationId, eventName: row.eventName,
    eventCode: row.eventCode, eventId: row.eventId, createdAt: row.createdAt, teamName: row.teamName,
    registrationType: row.registrationType, status: row.status,
    [leadKey]: { name: lead?.name, email: email ? email.slice(0,1) + '***@***' : '' },
  };
}

export async function readPage(model, filter, fields, req) {
  if (req.query.before) filter._id = { $lt: req.query.before };
  const limit = Number(req.query.limit || 100);
  const rows = await model.find(filter).select(fields).sort({ _id: -1 }).limit(limit + 1).lean();
  const data = rows.slice(0, limit);
  return { count: data.length, data, nextCursor: rows.length > limit ? data.at(-1)._id : null };
}
