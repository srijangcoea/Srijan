import jwt from 'jsonwebtoken';
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, createHmac } from 'node:crypto';
import mongoose from 'mongoose';
import { ActivityLog } from './models/ActivityLog.js';
import { Admin } from './models/Admin.js';
import { Registration } from './models/Registration.js';
import { SiteSettings } from './models/SiteSettings.js';
import { Event } from './models/Event.js';
import { verifyCode } from './middleware/totp.js';
import { generateToken, sessionHash } from './middleware/auth.js';

Object.assign(process.env, {
  NODE_ENV: 'test', DOTENV_CONFIG_PATH: 'nonexistent.env', JWT_SECRET: randomBytes(40).toString('hex'),
  TURNSTILE_SECRET: 'synthetic', TURNSTILE_HOSTNAME: 'example.test', MONGO_URI: '',
});
const { default: app } = await import('./server.js');
// No database connection. Stub all model calls before the first HTTP request.
mongoose.connection.readyState = 1;
Registration.collection.indexes = async () => [
  { key: { registrationId: 1 }, unique: true },
  { key: { eventId: 1, participantEmails: 1 }, unique: true, name: 'unique_event_participants',
    partialFilterExpression: { participantEmails: { $exists: true } } },
];
const event = { slug: 'event-1', name: 'Test', code: 'TEST', registrationOpen: true, registrationType: 'team' };
const settings = { registrationOpen: true, updatedBy: 'private' };
const lean = value => ({ lean: async () => value });
SiteSettings.findOne = () => lean(settings);
Event.findOneAndUpdate = async () => event;
Event.findOne = () => lean(event);
Event.find = () => ({ sort: () => lean([event]) });
let existing = null;
Registration.findOne = () => lean(existing);
Registration.countDocuments = async () => 0;
Registration.exists = async () => false;
let saved;
Registration.create = async doc => { saved = doc; };
const admin = { role: 'coordinator', isActive: true };
Admin.findById = () => ({ select: async () => admin });
Admin.findOne = async () => null;
const server = app.listen(0, '127.0.0.1');
await new Promise(resolve => server.once('listening', resolve));
after(() => server.close());
const request = global.fetch;
global.fetch = async (url, opts) => {
  assert.equal(url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
  return Response.json({ success: opts.body.get('response') === 'valid', hostname: 'example.test', action: 'registration' });
};
const call = (path, method = 'GET', body, headers = {}) => request(
  'http://127.0.0.1:' + server.address().port + '/api/' + path,
  { method, headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
const data = { eventId: 'event-1', teamName: 'Test', registrationType: 'team', termsAccepted: true,
  teamLeader: { name: 'Test', email: 'Test@example.test', phone: '9000000000', branch: 'Test', year: '1' } };
const submit = (payload = data, token = 'valid') => call('registrations','POST',payload,{'X-Registration-Challenge':token});

test('anonymous requests cannot access participant or admin endpoints', async () => {
  for (const route of ['GET registrations','GET registrations/check','GET registrations/stats','GET registrations/TEST',
    'DELETE registrations/TEST','GET admin/me','POST admin/exports','POST admin/logout','GET admin/dashboard','POST admin/seed','GET admin/activity-log',
    'PATCH admin/registrations/TEST/status','POST admin/registrations/bulk-status','POST admin/registrations/bulk-delete',
    'POST admin/attendance/mark','GET admin/attendance','GET admin/attendance/stats','PATCH admin/settings/registration',
    'PUT events/test','PATCH events/test']) {
    const [method,path] = route.split(' ');
    assert.equal((await call(path, method, ['GET','DELETE'].includes(method) ? undefined : {})).status,401,route);
  }
});
test('public event responses omit private fields even on legacy records', async () => {
  event.participants = [{ email: 'private@example.test' }];
  event.internalNotes = 'private';
  event.description = { email: 'private@example.test' };
  for (const path of ['events', 'events/event-1']) {
    const response = await call(path);
    assert.equal(response.status, 200);
    const text = await response.text();
    assert.match(text, /event-1/);
    assert.doesNotMatch(text, /private|participants|internalNotes/);
  }
  delete event.participants;
  delete event.internalNotes;
  delete event.description;
});

test('role, deactivation and token verification', async () => {
  const headers = { Authorization: 'Bearer ' + generateToken('a'.repeat(24)) };
  admin.sessionHash = sessionHash(headers.Authorization.slice(7));
  assert.equal((await call('registrations','GET',undefined,headers)).status,403);
  for (const [path, method] of [['admin/exports','POST'],['admin/settings/registration','PATCH'],
    ['registrations/TEST','DELETE']]) {
    assert.equal((await call(path,method,method === 'DELETE' ? undefined : {},headers)).status,403);
  }
  admin.role = 'super_admin';
  assert.equal((await call('admin/me','GET',undefined,headers)).status,200);
  admin.isActive = false;
  assert.equal((await call('admin/me','GET',undefined,headers)).status,401);
  assert.equal((await call('admin/me','GET',undefined,{Authorization:'Bearer invalid'})).status,401);
});
test('expired signed JWT and untrusted uploads denied, API headers enforced', async () => {
  const token = jwt.sign({ id:'a'.repeat(24) }, process.env.JWT_SECRET, {
    expiresIn: -1, issuer:'srijan', audience:'srijan-admin',
  });
  admin.sessionHash = sessionHash(token);
  admin.isActive = true;
  const denied = await call('admin/me', 'GET', undefined, {Authorization:'Bearer ' + token});
  assert.equal(denied.status,401);
  for (const header of ['cache-control','cdn-cache-control','vercel-cdn-cache-control']) {
    assert.match(denied.headers.get(header), /no-store/);
  }
  for (const header of ['content-security-policy','strict-transport-security','x-content-type-options',
    'x-frame-options','permissions-policy','referrer-policy','x-robots-tag']) assert.ok(denied.headers.get(header));
  assert.equal((await call('registrations','POST',{}, {'Content-Type':'multipart/form-data'})).status,415);
});

test('settings timestamp accepted, private fields omitted', async () => {
  const res = await call('settings/registration?_t=1');
  assert.equal(res.status,200);
  assert.equal((await res.json()).data.updatedBy,undefined);
  assert.match(res.headers.get('cache-control'),/no-store/);
});
test('origin, size, operator and mass assignment controls', async () => {
  assert.equal((await call('health','GET',undefined,{Origin:'https://untrusted.vercel.app'})).status,403);
  assert.equal((await submit({ x: 'x'.repeat(33000) })).status,413);
  for (const extra of [{ eventId: { $ne: null } }, { status:'approved' }, {teamName:'<b>not markup</b>'}, { termsAccepted:false },
    { teamLeader: { ...data.teamLeader, role:'admin' } }]) assert.equal((await submit({...data,...extra})).status,400);
});
test('challenge, closed registration and deadline block writes', async () => {
  assert.equal((await submit(data,'invalid')).status,403);
  for (const target of [settings,event]) {
    target.registrationOpen = false;
    assert.equal((await submit()).status,403);
    target.registrationOpen = true;
  }
  event.registrationDeadline = new Date(0);
  assert.equal((await submit()).status,403);
  delete event.registrationDeadline;
  assert.equal(saved,undefined);
});
test('confirmation only and duplicate privacy', async () => {
  const res = await submit();
  assert.equal(res.status,201);
  assert.deepEqual(Object.keys((await res.json()).data),['registrationId']);
  assert.deepEqual(saved.participantEmails,['test@example.test']);
  existing = { registrationId:'SECRET-ID' };
  const duplicate = await submit();
  assert.equal(duplicate.status,409);
  assert.doesNotMatch(await duplicate.text(),/SECRET-ID|example.test/);
});
test('login, MFA replay prevention, private fields and logout', async () => {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac('sha1','12345678901234567890').update(counter).digest();
  const otp = String((digest.readUInt32BE(digest[19] % 16) & 0x7fffffff) % 1000000).padStart(6,'0');
  const account = new Admin({ name: 'Synthetic', role: 'super_admin', email: 'test@example.test' });
  account.comparePassword = async () => true;
  process.env.ADMIN_TOTP_KEYS = JSON.stringify({ [account.id]: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ' });
  Admin.findOne = async () => account;
  Admin.findById = () => ({ select: async () => account });
  ActivityLog.create = async () => {};
  Admin.updateOne = async (where, update) => {
    if (update.$unset) account.sessionHash = undefined;
    else {
      if (account.lastOtpStep >= where.$or[1].lastOtpStep.$lt) return { modifiedCount: 0 };
      Object.assign(account, update.$set);
    }
    return { modifiedCount: 1 };
  };
  const login = otp => call('admin/login','POST',{email:account.email,password:'synthetic',otp});
  assert.equal((await login('invalid')).status,401);
  const res = await login(otp);
  assert.equal(res.status,200);
  const { data } = await res.json();
  const headers = {Authorization: 'Bearer ' + data.token};
  assert.equal((await login(otp)).status,401);
  const profile = await call('admin/me','GET',undefined,headers);
  assert.equal(profile.status,200);
  assert.doesNotMatch(await profile.text(),/sessionHash|lastOtpStep|password/);
  assert.equal((await call('admin/logout','POST',{},headers)).status,204);
  assert.equal((await call('admin/me','GET',undefined,headers)).status,401);
});

test('RFC 6238 vector and throttling', async () => {
  assert.equal(verifyCode('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ','287082',59000),1);
  for(let i=3;i<6;i++) assert.equal((await call('admin/login','POST',{})).status,i===5?429:401);
  for(let i=0;i<21;i++) assert.equal([400,429].includes((await submit({})).status),true);
  assert.equal((await submit()).status,429);
});
