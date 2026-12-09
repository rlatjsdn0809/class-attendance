// Supabase REST API 호출. 비밀 키는 서버 환경변수에서만 읽는다 (브라우저로 보내지 않음).
import { HttpError } from './http.js';

export async function db(path, { method = 'GET', body, prefer, messages = {} } = {}) {
  // 붙여 넣을 때 섞여 들어간 공백·줄바꿈을 제거한다 (키 값 자체에는 공백이 없음)
  const url = (process.env.SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SECRET_KEY || '').replace(/\s+/g, '');
  if (!url || !key) throw new HttpError(500, '서버 환경변수(SUPABASE_URL, SUPABASE_SECRET_KEY)가 설정되지 않았습니다.');

  const headers = { apikey: key, 'Content-Type': 'application/json' };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`; // 예전 형식(service_role) 키도 지원
  if (prefer) headers.Prefer = prefer;

  const res = await fetch(`${url.replace(/\/+$/, '')}/rest/v1/${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const code = data && data.code;
    if (code === '23505') throw new HttpError(409, messages.duplicate || '이미 등록된 내용입니다.');
    if (code === '23503') throw new HttpError(400, messages.missing || '연결된 학생을 찾을 수 없습니다.');
    console.error('Supabase 오류', res.status, data);
    throw new HttpError(502, '데이터베이스 처리 중 문제가 생겼습니다.');
  }
    return data;
}
