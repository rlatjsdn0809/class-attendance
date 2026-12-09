// 실제 Supabase 대신 가짜 fetch로 API의 권한·검증·오류 처리를 확인한다.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import students from '../api/students.js';
import attendance from '../api/attendance.js';

let calls;
let reply;

beforeEach(() => {
  process.env.SUPABASE_URL = 'https://example.supabase.co';
  process.env.SUPABASE_SECRET_KEY = 'sb_secret_test';
  process.env.TEACHER_PIN = '1234';
  calls = [];
  reply = { status: 200, body: [] };
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(reply.body), { status: reply.status });
  };
});

async function call(handler, { method = 'GET', query = {}, body, pin } = {}) {
  const req = { method, query, body, headers: pin ? { 'x-teacher-pin': pin } : {} };
  const res = {
    statusCode: 200,
    data: undefined,
    headers: {},
    setHeader(k, v) { this.headers[k] = v; },
    status(code) { this.statusCode = code; return this; },
    json(d) { this.data = d; return this; },
  };
  await handler(req, res);
  return res;
}

test('학생 목록은 PIN 없이 조회된다', async () => {
  reply.body = [{ id: 1, name: '별님' }];
  const res = await call(students);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.data, [{ id: 1, name: '별님' }]);
  assert.equal(calls[0].init.headers.apikey, 'sb_secret_test');
});

test('PIN이 없거나 틀리면 등록이 거부되고 DB를 호출하지 않는다', async () => {
  let res = await call(students, { method: 'POST', body: { name: '별님' } });
  assert.equal(res.statusCode, 401);
  res = await call(students, { method: 'POST', body: { name: '별님' }, pin: '9999' });
  assert.equal(res.statusCode, 401);
  assert.equal(calls.length, 0);
});

test('PIN이 맞으면 학생을 등록한다', async () => {
  reply = { status: 201, body: [{ id: 7, name: '달님' }] };
  const res = await call(students, { method: 'POST', body: { name: ' 달님 ' }, pin: '1234' });
  assert.equal(res.statusCode, 201);
  assert.equal(JSON.parse(calls[0].init.body).name, '달님');
});

test('같은 이름은 409와 안내 문장으로 응답한다', async () => {
  reply = { status: 409, body: { code: '23505' } };
  const res = await call(students, { method: 'POST', body: { name: '별님' }, pin: '1234' });
  assert.equal(res.statusCode, 409);
  assert.match(res.data.error, /이미 등록된 이름/);
});

test('잘못된 출석 상태는 400으로 거부한다', async () => {
  const res = await call(attendance, {
    method: 'POST',
    body: { student_id: 1, date: '2026-12-09', status: '조퇴' },
    pin: '1234',
  });
  assert.equal(res.statusCode, 400);
  assert.equal(calls.length, 0);
});

test('출석 체크는 같은 날짜 기록을 덮어쓰는 upsert로 저장한다', async () => {
  reply.body = [{ id: 3, student_id: 1, date: '2026-12-09', status: '지각' }];
  const res = await call(attendance, {
    method: 'POST',
    body: { student_id: 1, date: '2026-12-09', status: '지각' },
    pin: '1234',
  });
  assert.equal(res.statusCode, 200);
  assert.match(calls[0].url, /on_conflict=student_id,date/);
  assert.match(calls[0].init.headers.Prefer, /merge-duplicates/);
});

test('조회 조건이 없으면 400, 잘못된 번호도 400', async () => {
  assert.equal((await call(attendance)).statusCode, 400);
  assert.equal((await call(students, { query: { id: 'abc' } })).statusCode, 400);
});

test('DB 오류는 502와 일반 안내 문장으로 감춘다', async () => {
  reply = { status: 500, body: { message: 'internal detail' } };
  const res = await call(students);
  assert.equal(res.statusCode, 502);
  assert.doesNotMatch(res.data.error, /internal detail/);
});

test('지원하지 않는 메서드는 405', async () => {
  const res = await call(students, { method: 'PUT' });
  assert.equal(res.statusCode, 405);
});
