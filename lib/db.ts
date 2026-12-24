import 'server-only';
import path from 'node:path';
import { SCHEMA } from './schema';

/* 배포본은 DATABASE_URL 의 Postgres 를, 이 컴퓨터에서 시험할 때는 .data 폴더의 PGlite 를 쓴다. SQL 은 같다. */
type Row = Record<string, unknown>;
export type Runner = <T = Row>(sql: string, params?: unknown[]) => Promise<T[]>;
type Driver = { run: Runner; tx: <T>(fn: (run: Runner) => Promise<T>) => Promise<T> };

async function connect(): Promise<Driver> {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) {
    const { Pool } = await import('pg');
    const pool = new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 5000, connectionTimeoutMillis: 10000 });
    pool.on('error', (e) => console.error('DB 연결 오류', e.message));
    const c = await pool.connect();
    try {
      await c.query('begin');
      await c.query('select pg_advisory_xact_lock(712001)'); // 여러 서버가 동시에 표를 만들지 않도록
      await c.query(SCHEMA);
      await c.query('commit');
    } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); }
    return {
      run: async <T,>(sql: string, params?: unknown[]) => (await pool.query(sql, params)).rows as T[],
      tx: async (fn) => {
        const t = await pool.connect();
        try {
          await t.query('begin');
          const out = await fn(async <T,>(sql: string, params?: unknown[]) => (await t.query(sql, params)).rows as T[]);
          await t.query('commit');
          return out;
        } catch (e) { await t.query('rollback').catch(() => {}); throw e; } finally { t.release(); }
      },
    };
  }
  if (process.env.VERCEL) throw new Error('데이터베이스가 연결되지 않았습니다. 버셀 프로젝트의 Storage 에서 Postgres 를 연결해 주세요.');
  const { PGlite } = await import('@electric-sql/pglite');
  const { mkdirSync } = await import('node:fs');
  const dir = path.join(/*turbopackIgnore: true*/ process.cwd(), process.env.LOCAL_DATA_DIR || '.data');
  mkdirSync(dir, { recursive: true });
  const lite = await PGlite.create(path.join(dir, 'db'));
  await lite.exec(SCHEMA);
  return {
    run: async <T,>(sql: string, params?: unknown[]) => (await lite.query(sql, params)).rows as T[],
    tx: (fn) => lite.transaction((t) => fn(async <T,>(sql: string, params?: unknown[]) => (await t.query(sql, params)).rows as T[])) as never,
  };
}

const store = globalThis as unknown as { __db?: Promise<Driver> };
function driver() {
  store.__db ??= connect().catch((e) => { store.__db = undefined; throw e; });
  return store.__db;
}
export const query: Runner = async (sql, params) => (await driver()).run(sql, params);
export const tx = async <T,>(fn: (run: Runner) => Promise<T>) => (await driver()).tx(fn);

/** 정해진 열 이름만으로 insert / update 문을 만든다. 열 이름은 코드에서만 오고 손님 입력이 섞이지 않는다 */
export async function insert(run: Runner, table: string, row: Row): Promise<number> {
  const k = Object.keys(row);
  const r = await run<{ id: number }>(`insert into ${table} (${k}) values (${k.map((_, i) => `$${i + 1}`)}) returning id`, Object.values(row));
  return r[0].id;
}
export async function update(run: Runner, table: string, id: number, row: Row): Promise<boolean> {
  const k = Object.keys(row);
  const r = await run(`update ${table} set ${k.map((c, i) => `${c} = $${i + 1}`)}, updated_at = now() where id = $${k.length + 1} returning id`, [...Object.values(row), id]);
  return r.length > 0;
}
