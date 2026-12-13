import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { monitor } from './middleware/monitor.js';

test('security logs redact requests and threshold alert contains only counters', t => {
  const output = [];
  const alerts = [];
  t.mock.method(console,'info', line => output.push(line));
  t.mock.method(console,'warn', line => output.push(line));
  t.mock.method(global,'fetch',async (url, opts) => {
    alerts.push(JSON.parse(opts.body));
    return {ok:true};
  });
  process.env.NODE_ENV = 'production';
  process.env.SECURITY_ALERT_URL = 'https://example.invalid/fixture';
  for (let i = 0; i < 5; i++) {
    const response = Object.assign(new EventEmitter(),{ statusCode:401,set(){},locals:{} });
    monitor({ path:'/api/admin/login',method:'POST',ip:'192.0.2.10',route:{path:'/login'},
      query:{email:'fixture@example.test'},headers:{authorization:'private'},body:{password:'secret'} },
      response,()=>response.emit('finish'));
  }
  assert.equal(output.length,6);
  assert.equal(alerts.length,1);
  assert.equal(alerts[0].kind,'login_failed');
  assert.doesNotMatch(output.join(''),/192\.0\.2|fixture|secret|private|example\.test/);
});
