// Run with Node and @electric-sql/pglite. All data stays in memory.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

async function check(legacy) {
  const db = new PGlite();
  const first = "00000000-0000-0000-0000-000000000001";
  const second = "00000000-0000-0000-0000-000000000002";
  try {
    await db.exec(`
      create role authenticated;
      create role anon;
      create schema auth;
      grant usage on schema auth to authenticated;
      create table auth.users(id uuid primary key);
      insert into auth.users values ('${first}'), ('${second}');
      create table auth.mfa_factors(user_id uuid, status text);
      create function auth.uid() returns uuid language sql as
        $$select current_setting('test.uid')::uuid$$;
      create function auth.jwt() returns jsonb language sql as
        $$select current_setting('test.jwt')::jsonb$$;
    `);
    if (legacy)
      await db.exec(`
      create table public.user_tasks(
        id uuid primary key default gen_random_uuid(), user_id uuid,
        task_id text, completed boolean, completed_at timestamptz, created_at timestamptz
      );
      insert into user_tasks(user_id,task_id,completed,completed_at)
        values ('${first}','housing',true,'2026-01-01');
      create policy old_access on user_tasks using (true);
    `);
    for (const file of ["202612240001_finguide", "202612250001_planner"]) {
      await db.exec(
        readFileSync("supabase/migrations/" + file + ".sql", "utf8"),
      );
    }
    if (legacy) {
      // Model a deployed project whose other tables already exist.
      await db.exec("drop table public.feedback");
      await db.exec(readFileSync("supabase/repairs/missing_feedback.sql", "utf8"));
    }
    await db.exec(readFileSync("tests/phase2-preflight.sql", "utf8"));
    const rows = async (sql) => (await db.query(sql)).rows;
    await db.exec(`
      set role authenticated;
      set test.uid = '${first}';
      set test.jwt = '{}';
    `);
    if (legacy)
      assert.deepEqual(await rows("select status from user_tasks"), [
        { status: "completed" },
      ]);
    await db.exec(`
      insert into profiles(id) values (auth.uid());
      update profiles set planner='{"Rent":"600","due:housing":"2030-01-01T10:00"}';
      insert into feedback(topic,message) values ('Services','Sample');
      insert into user_tasks(user_id,task_id,status) values (auth.uid(),'housing','started')
        on conflict(user_id,task_id) do update set status=excluded.status;
    `);
    assert.deepEqual(await rows("select status from user_tasks"), [
      { status: "started" },
    ]);
    if (legacy)
      assert.deepEqual(
        await rows("select completed,completed_at from user_tasks"),
        [{ completed: false, completed_at: null }],
      );
    await assert.rejects(rows("update profiles set planner='[]'"), {
      code: "23514",
    });
    await db.exec(`set test.uid = '${second}'`);
    for (const table of ["profiles", "feedback", "user_tasks"]) {
      assert.deepEqual(await rows("select * from " + table), []);
    }
    await db.exec(`set test.jwt = '{"app_metadata":{"finguide_role":"reviewer"}}';
      update feedback set resolved=true;`);
    assert.deepEqual(await rows("select resolved from feedback"), [
      { resolved: true },
    ]);
    await db.exec(`reset role;
      insert into auth.mfa_factors values ('${first}','verified');
      set role authenticated;
      set test.uid = '${first}';
      set test.jwt = '{"aal":"aal1"}';`);
    assert.deepEqual(await rows("select * from profiles"), []);
    await assert.rejects(
      rows("insert into feedback(topic,message) values ('Other','Blocked')"),
      { code: "42501" },
    );
    await db.exec(`set test.jwt = '{"aal":"aal2"}'`);
    assert.equal(
      (await rows("select planner from profiles"))[0].planner.Rent,
      "600",
    );
    await assert.rejects(rows("select public.delete_my_account()"), {
      code: "P0001",
    });
    await db.exec(`
      reset role;
      insert into user_tasks(user_id,task_id,status) values ('${second}','housing','pending');
      set role authenticated;
      select set_config('test.jwt', json_build_object(
        'aal','aal2','amr',json_build_array(json_build_object(
          'method','password','timestamp',extract(epoch from now())::bigint
        ))
      )::text, false);
      select public.delete_my_account();
      reset role;
    `);
    // Inspect as the database owner so row policies cannot hide orphaned rows.
    assert.deepEqual(await rows("select id from auth.users"), [{ id: second }]);
    assert.deepEqual(await rows("select user_id from user_tasks"), [{ user_id: second }]);
    assert.deepEqual(await rows("select id from profiles"), []);
    assert.deepEqual(await rows("select id from feedback"), []);
    console.log(legacy ? "Legacy upgrade passed" : "Fresh install passed");
  } finally {
    await db.close();
  }
}
check(false)
  .then(() => check(true))
  .catch((error) => {
    console.error(error.message, error.detail, error.position);
    process.exitCode = 1;
  });
