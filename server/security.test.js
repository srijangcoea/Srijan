import jwt from 'jsonwebtoken';
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { ActivityLog } from './models/ActivityLog.js';
import { Admin } from './models/Admin.js';
import { Registration } from './models/Registration.js';
import { SiteSettings } from './models/SiteSettings.js';
import { Event } from './models/Event.js';
import bcrypt from 'bcryptjs';
import { generateToken, sessionHash } from './middleware/auth.js';

Object.assign(process.env, {
  ADMIN_EMAIL: 'test@example.test', NODE_ENV: 'test', DOTENV_CONFIG_PATH: 'nonexistent.env', JWT_SECRET: randomBytes(40).toString('hex'),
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
Event.find = () => ({ lean: async () => [event], sort: () => lean([event]) });
let existing = null;
Registration.findOne = () => lean(existing);
Registration.countDocuments = async () => 0;
Registration.exists = async () => false;
let saved;
Registration.create = async doc => { saved = doc; };
const admin = { email: 'test@example.test', role: 'coordinator', isActive: true };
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
test('event records and full settings are inaccessible to anonymous browsers', async () => {
  for (const path of ['events?_t=123', 'events/event-1', 'admin/settings/registration']) {
    const response = await call(path);
    assert.equal(response.status, 401);
    assert.doesNotMatch(await response.text(), /event-1|_id|__v|database|private/);
  }
});

test('role, deactivation and token verification', async () => {
  const headers = { Authorization: 'Bearer ' + generateToken('a'.repeat(24)) };
  admin.sessionHash = sessionHash(headers.Authorization.slice(7));
  assert.equal((await call('registrations','GET',undefined,headers)).status,403);
  for (const [path, method] of [['events','GET'],['events/event-1','GET'],['admin/exports','POST'],['admin/settings/registration','PATCH'],
    ['registrations/TEST','DELETE']]) {
    assert.equal((await call(path,method,['DELETE','GET'].includes(method) ? undefined : {},headers)).status,403);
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
  assert.deepEqual((await res.json()).data,{ registrationOpen:true, openEventIds:['event-1'] });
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
test('email and password, private fields and logout', async () => {
  const password = randomBytes(18).toString('hex');
  process.env.ADMIN_PASSWORD_HASH = await bcrypt.hash(password, 12);
  const account = new Admin({ name: 'Synthetic', role: 'super_admin', email: 'test@example.test' });
  Admin.findOne = async () => account;
  Admin.findById = () => ({ select: async () => account });
  ActivityLog.create = async () => {};
  Admin.updateOne = async (where, update) => {
    if (update.$unset) account.sessionHash = undefined;
    else {
      Object.assign(account, update.$set);
    }
    return { modifiedCount: 1 };
  };
  const login = (email, password) => call('admin/login','POST',{email,password});
  assert.equal((await login(account.email,'invalid')).status,401);
  assert.equal((await login('other@example.test',password)).status,401);
  const res = await login(account.email,password);
  assert.equal(res.status,200);
  const { data } = await res.json();
  const headers = {Authorization: 'Bearer ' + data.token};
  const profile = await call('admin/me','GET',undefined,headers);
  assert.equal(profile.status,200);
  assert.doesNotMatch(await profile.text(),/sessionHash|lastOtpStep|password/);
  assert.equal((await call('admin/logout','POST',{},headers)).status,204);
  assert.equal((await call('admin/me','GET',undefined,headers)).status,401);
});

test('login and registration throttling', async () => {
  for(let i=3;i<6;i++) assert.equal((await call('admin/login','POST',{})).status,i===5?429:401);
  for(let i=0;i<21;i++) assert.equal([400,429].includes((await submit({})).status),true);
  assert.equal((await submit()).status,429);
});
