// Explicit local-only integration test. Starts a fresh mongod with random credentials.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { Admin } from './models/Admin.js';
import { Registration } from './models/Registration.js';
import { ActivityLog } from './models/ActivityLog.js';
import { Attendance } from './models/Attendance.js';
import { SiteSettings } from './models/SiteSettings.js';
import { Event } from './models/Event.js';

test('isolated database permissions, indexes and authenticated application workflow', { timeout: 60000 }, async t => {
  const folder = await mkdtemp(join(tmpdir(), 'srijan-synthetic-'));
  const probe = createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  const binary = process.env.TEST_MONGOD || (process.platform === 'win32'
    ? 'C:/Program Files/MongoDB/Server/8.2/bin/mongod.exe' : 'mongod');
  const proc = spawn(binary, ['--dbpath', folder, '--port', String(port), '--bind_ip', '127.0.0.1',
    '--auth', '--wiredTigerCacheSizeGB', '0.25', '--logpath', join(folder, 'mongo.log')],
    { windowsHide: true, stdio: 'ignore' });
  const uri = 'mongodb://127.0.0.1:' + port + '/srijan_test';
  const client = auth => new mongoose.mongo.MongoClient(uri, { auth, authSource: 'admin', serverSelectionTimeoutMS: 12000 });
  const anonymous = client();
  const credentials = { username: 'fixture', password: randomBytes(32).toString('hex') };
  const root = client(credentials);
  let server;
  t.after(async () => {
    if (server) server.close();
    await Promise.allSettled([mongoose.disconnect(), root.close(), anonymous.close()]);
    if (proc.exitCode === null && proc.pid) {
      const closed = once(proc, 'close');
      proc.kill();
      await closed;
    }
    await rm(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  });
  await once(proc, 'spawn');
  await anonymous.connect();
  assert.equal(proc.exitCode, null);
  assert.match(await readFile(join(folder, 'mongo.log'), 'utf8'), /Waiting for connections/);
  await anonymous.db('admin').command({ createUser: credentials.username, pwd: credentials.password, roles: ['root'] });
  await root.connect();
  const db = root.db();
  const role = JSON.parse(await readFile(new URL('./migrations/atlas-role.json', import.meta.url), 'utf8'));
  const privileges = role.actions.flatMap(({ action, resources }) => resources.map(r => ({
    resource: { db: db.databaseName, collection: r.collection },
    actions: [action === 'LIST_INDEXES' ? 'listIndexes' : action.toLowerCase()],
  })));
  await db.command({ createRole: role.roleName, privileges, roles: [] });
  const pass = randomBytes(32).toString('hex');
  await db.command({ createUser: 'application', pwd: pass, roles: [role.roleName] });
  for (const model of [Admin, Registration, Attendance, ActivityLog, SiteSettings, Event]) {
    const collection = db.collection(model.collection.name);
    for (const [keys, options] of model.schema.indexes()) await collection.createIndex(keys, options);
  }
  for (const operation of [c => c.findOne({}), c => c.insertOne({}), c => c.updateOne({}, { $set: { x: 1 } }), c => c.deleteOne({})]) {
    await assert.rejects(operation(anonymous.db().collection('registrations')), { code: 13 });
  }
  await mongoose.connect(uri, { user: 'application', pass, autoCreate: false, autoIndex: false });
  await assert.rejects(Admin.collection.insertOne({ name: 'test' }), { code: 13 });
  await assert.rejects(ActivityLog.collection.deleteOne({}), { code: 13 });
  await assert.rejects(Registration.collection.createIndex({ private: 1 }), { code: 13 });
  const password = randomBytes(18).toString('hex');
  const admin = new Admin({ name: 'Fixture', email: 'admin@example.test', password, role: 'super_admin' });
  await admin.validate();
  const fixture = db.collection('admins');
  // Exercise the real pre-save password hook using a separate fixture writer.
  const writer = mongoose.createConnection(uri, {
    user: credentials.username, pass: credentials.password,
    authSource: 'admin', autoIndex: false, autoCreate: false
  });
  await writer.asPromise();
  try { await writer.model('Admin', Admin.schema).create(admin.toObject()); }
  finally { await writer.close(); }
  assert.match((await fixture.findOne({})).password, /^\$2[ab]\$12\$/);
  Object.assign(process.env, {
    NODE_ENV: 'test', DOTENV_CONFIG_PATH: 'nonexistent.env', MONGO_URI: '',
    JWT_SECRET: randomBytes(36).toString('hex'), TURNSTILE_SECRET: 'fixture', TURNSTILE_HOSTNAME: 'example.test',
    ADMIN_EMAIL: admin.email, ADMIN_PASSWORD_HASH: (await fixture.findOne({})).password
  });
  const { default: app } = await import('./server.js');
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const http = global.fetch;
  t.mock.method(global, 'fetch', async url => {
    assert.equal(url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
    return Response.json({ success: true, hostname: 'example.test', action: 'registration' });
  });
  let token;
  async function call(path, method = 'GET', body, expected = 200, authorized = true) {
    const headers = { 'Content-Type': 'application/json', 'X-Registration-Challenge': 'synthetic' };
    if (token && authorized) headers.Authorization = 'Bearer ' + token;
    const response = await http('http://127.0.0.1:' + server.address().port + '/api/' + path,
      { method, headers, body: JSON.stringify(body) });
    assert.equal(response.status, expected, method + ' ' + path + ' returned ' + response.status);
    assert.match(response.headers.get('cache-control'), /no-store/);
    return expected === 204 ? null : (await response.json()).data;
  }
  token = (await call('admin/login', 'POST', { email: admin.email, password })).token;
  await call('admin/me');
  await call('admin/settings/registration', 'PATCH', { registrationOpen: true });
  await call('events/event-2', 'PATCH', { registrationOpen: true, venue: 'Fixture' });
  const events = await call('events');
  assert.ok(events.some(event => event.slug === 'event-2'));
  assert.equal((await call('events/event-2')).venue, 'Fixture');
  assert.equal((await call('admin/settings/registration')).registrationOpen, true);
  const availability = () => call('settings/registration', 'GET', undefined, 200, false);
  assert.ok((await availability()).openEventIds.includes('event-2'));
  await call('events/event-2', 'PATCH', {registrationDeadline:'2020-01-01'});
  assert.ok(!(await availability()).openEventIds.includes('event-2'));
  await call('events/event-2', 'PATCH', {registrationDeadline:null});
  const registration = {
    eventId: 'event-2', teamName: 'Fixture', registrationType: 'team', termsAccepted: true,
    teamLeader: { name: 'Test', email: 'a@example.test', phone: '9000000000', branch: 'Test', year: '1' }
  };
  const { registrationId } = await call('registrations', 'POST', registration, 201, false);
  await call('registrations', 'POST', registration, 409, false);
  await db.collection('registrations').updateOne({ registrationId }, { $set: { paymentSecret: 'private', 'teamLeader.private': 'private' } });
  await call('registrations', 'GET', undefined, 401, false);
  const rows = await call('registrations');
  assert.equal(rows.length, 1);
  assert.doesNotMatch(JSON.stringify(rows), /private|participantEmails/);
  const item = await call('registrations/' + registrationId);
  assert.equal(item.teamLeader.email, 'a@example.test');
  assert.doesNotMatch(JSON.stringify(item), /private/);
  await assert.rejects(Registration.collection.insertOne({
    registrationId: 'SECOND', eventId: 'event-2',
    participantEmails: ['a@example.test']
  }), { code: 11000 });
  const dashboard = await call('admin/dashboard');
  assert.equal(dashboard.kpi.totalParticipants, 1);
  assert.doesNotMatch(JSON.stringify(dashboard), /example.test|9000000000/);
  await call('admin/registrations/' + item._id + '/status', 'PATCH', { status: 'pending' });
  await call('admin/registrations/bulk-status', 'POST', { ids: [item._id], status: 'confirmed' });
  await call('admin/attendance/mark', 'POST', { registrationId, present: true });
  assert.equal((await call('admin/attendance')).length, 1);
  await call('admin/attendance/stats');
  for (const format of ['pdf', 'xlsx']) await call('admin/exports', 'POST', { format, report: 'registration', count: 1 });
  assert.equal(await ActivityLog.countDocuments({ action: 'EXPORT_AUTHORIZED' }), 2);
  await call('admin/activity-log');
  await call('registrations/' + registrationId, 'DELETE');
  assert.equal(await Registration.countDocuments(), 0);
  await call('admin/logout', 'POST', {}, 204);
  await call('admin/me', 'GET', undefined, 401);
});
