import { randomUUID, createHmac, randomBytes } from 'node:crypto';

const logKey = randomBytes(32);
const pseudonym = value => createHmac('sha256', logKey).update(value).digest('hex').slice(0, 20);
const counters = new Map();
function alert(kind, now) {
  const current = counters.get(kind);
  const counter = current && now - current.start < 60000 ? current : { start: now, count: 0 };
  counters.set(kind, counter);
  counter.count++;
  if (counter.count !== (kind === 'rate_limited' ? 1 : 5)) return;
  const event = { level: 'alert', kind, time: new Date(now).toISOString(), count: counter.count };
  console.warn(JSON.stringify(event));
  const url = process.env.SECURITY_ALERT_URL;
  if (url?.startsWith('https://') && process.env.NODE_ENV === 'production') {
    fetch(url, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(3000),
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(event) })
      .then(response => { if (!response.ok) throw new Error(); })
      .catch(() => console.warn(JSON.stringify({ level: 'warn', kind: 'alert_delivery_failed' })));
  }
}

export function monitor(req, res, next) {
  const requestId = randomUUID();
  res.set('X-Request-Id', requestId);
  const area = /^\/api\/(admin|events|settings|registrations)\b/i.exec(req.path)?.[1]?.toLowerCase();
  res.on('finish', () => {
    const status = res.statusCode;
    const route = req.route?.path || 'unmatched';
    const kind = status === 429 ? 'rate_limited' :
      status >= 500 ? 'server_error' :
      area === 'admin' && route === '/login' && status >= 400 ? 'login_failed' :
      [401,403].includes(status) ? 'access_denied' :
      status >= 400 ? 'request_rejected' :
      req.method === 'GET' ? 'read' : 'operation';
    if (!req.admin && status < 400 && req.method === 'GET') return;
    if (process.env.NODE_ENV !== 'test') {
      console.info(JSON.stringify({ time: new Date().toISOString(), kind, requestId,
        source: pseudonym(req.ip || 'unknown'),
        created: res.locals.createdRegistration ? pseudonym(res.locals.createdRegistration) : undefined,
        area, route, method: req.method, status, actor: req.admin?._id || null }));
      if (status >= 400) alert(kind, Date.now());
    }
  });
  next();
}
