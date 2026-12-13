// Run with TEST_PG_ROOT set to a temporary directory containing @electric-sql/pglite.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';

test('legacy SQL denies both browser roles on all four tables', async t => {
  const require = createRequire(resolve(process.env.TEST_PG_ROOT, 'test.cjs'));
  const { PGlite } = require('@electric-sql/pglite');
  const pg = new PGlite();
  t.after(() => pg.close());
  const tables = ['registrations','admins','attendance','admin_activity_log'];
  await pg.exec('CREATE ROLE anon; CREATE ROLE authenticated;');
  for (const table of tables) {
    await pg.exec('CREATE TABLE ' + table + '(id integer); INSERT INTO ' + table + ' VALUES(1);' +
      'GRANT ALL ON ' + table + ' TO anon, authenticated;' +
      'CREATE POLICY old_access ON ' + table + ' FOR ALL USING(true) WITH CHECK(true);');
  }
  await pg.exec('CREATE FUNCTION public.is_admin() RETURNS boolean LANGUAGE SQL AS $$ SELECT true $$;');
  const migration = await readFile(new URL('./deny-browser.sql',import.meta.url),'utf8');
  await pg.exec(migration);
  await pg.exec(migration);
  for (const role of ['anon','authenticated']) {
    for (const table of tables) {
      await pg.exec('SET ROLE ' + role);
      await assert.rejects(pg.query('SELECT * FROM ' + table),{code:'42501'});
      await assert.rejects(pg.query('SELECT public.is_admin()'),{code:'42501'});
      await pg.exec('RESET ROLE');
      // Test the restrictive RLS policy independently of the revoked grants.
      await pg.exec('GRANT SELECT, INSERT, UPDATE, DELETE ON ' + table + ' TO ' + role + ';SET ROLE ' + role);
      assert.equal((await pg.query('SELECT * FROM ' + table)).rows.length,0);
      assert.equal((await pg.query('UPDATE ' + table + ' SET id=2')).affectedRows,0);
      assert.equal((await pg.query('DELETE FROM ' + table)).affectedRows,0);
      await assert.rejects(pg.query('INSERT INTO ' + table + ' VALUES(3)'),{code:'42501'});
      await pg.exec('RESET ROLE');
      assert.deepEqual((await pg.query('SELECT * FROM ' + table)).rows,[{id:1}]);
    }
  }
});
