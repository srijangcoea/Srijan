import rateLimit from 'express-rate-limit';

const limiter = (max, windowMs) => rateLimit({
  max, windowMs, standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Try again later.' },
});
export const apiLimit = limiter(180, 60000);
export const exportLimit = limiter(10, 60000);
export const loginLimit = limiter(5, 900000);

const safe = (v, depth = 0) => {
  if (depth > 4) return false;
  if (Array.isArray(v)) return v.length <= 500 && v.every(x => safe(x, depth + 1));
  if (!v || typeof v !== 'object') return typeof v !== 'string' || v.length <= 1024;
  return Object.entries(v).every(([key, x]) =>
    /^(?:_t|[a-zA-Z][a-zA-Z0-9_]*)$/.test(key) && !Object.hasOwn(Object.prototype, key) &&
    key !== 'prototype' && safe(x, depth + 1));
};

export function firewall(req, res, next) {
  const reject = () => res.status(400).json({ success: false, message: 'Invalid request.' });
  const q = req.query;
  if (!Object.values(q).every(v => typeof v === 'string' && v.length <= 160) ||
      (q.before !== undefined && !/^[a-f0-9]{24}$/i.test(q.before)) ||
      !safe(q) || (q.page !== undefined && !/^[1-9]\d{0,4}$/.test(q.page)) ||
      (q.limit !== undefined && !/^(?:[1-9]\d?|100)$/.test(q.limit))) return reject();
  if (!['POST', 'PUT', 'PATCH'].includes(req.method)) return next();
  if (!req.is('application/json')) return res.sendStatus(415);
  const b = req.body;
  if (!b || Array.isArray(b) || !safe(b)) return reject();
  // Registration and event metadata are plain text, never markup.
  const textOnly = value => typeof value === 'string' ? !/[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value) :
    !value || typeof value !== 'object' || Object.values(value).every(textOnly);
  if (Object.entries(b).some(([key,v]) => key !== 'password' && !textOnly(v))) return reject();
  if (Object.entries(b).some(([k,v]) => !['members','participant','teamLeader','ids'].includes(k) && v && typeof v === 'object')) return reject();
  if ('ids' in b && (!Array.isArray(b.ids) || !b.ids.every(id => typeof id === 'string' && /^[a-z0-9-]{1,80}$/i.test(id)))) return reject();
  if ('rejectionReason' in b && b.rejectionReason != null && typeof b.rejectionReason !== 'string') return reject();
  if ('registrationId' in b && typeof b.registrationId !== 'string') return reject();
  if ('present' in b && typeof b.present !== 'boolean') return reject();
  next();
}

export function validateRegistration(req, res, next) {
  const b = req.body;
  const fields = ['eventId','eventCode','eventName','registrationType','teamName','teamLeader','participant','members','termsAccepted'];
  const person = p => p && typeof p === 'object' && !Array.isArray(p) &&
    Object.entries(p).every(([key,v]) => ['name','email','phone','branch','department','college','year'].includes(key) &&
      typeof v === 'string' && v.length <= 254) && /^[+\d ()-]{10,20}$/.test(p.phone || '');
  if (!Object.keys(b).every(k => fields.includes(k)) || b.termsAccepted !== true ||
      typeof b.eventId !== 'string' || !/^[a-z0-9-]{1,64}$/i.test(b.eventId) ||
      typeof b.teamName !== 'string' || b.teamName.length > 120 ||
      !['team','individual'].includes(b.registrationType) ||
      (b.registrationType === 'team' ? !person(b.teamLeader) || 'participant' in b :
        !person(b.participant) || 'teamLeader' in b || b.members?.length) ||
      ('members' in b && (!Array.isArray(b.members) || b.members.length > 30 || !b.members.every(person)))) {
    return res.status(400).json({ success: false, message: 'Invalid registration fields.' });
  }
  next();
}

export const literalSearch = term => new RegExp(term.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&'), 'i');
