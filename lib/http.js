// API 공통 처리: 오류 응답, 교사 PIN 확인, 요청 본문 읽기
import { timingSafeEqual } from 'node:crypto';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// 검증 함수가 돌려준 오류 문장이 있으면 400으로 응답하게 한다.
export function check(message) {
  if (message) throw new HttpError(400, message);
}

// 쓰기 요청(등록·수정·삭제)은 x-teacher-pin 헤더가 환경변수 TEACHER_PIN과 같아야 한다.
export function requirePin(req) {
  const expected = process.env.TEACHER_PIN;
  if (!expected) throw new HttpError(500, '서버에 교사 PIN이 설정되지 않았습니다.');
  const given = req.headers['x-teacher-pin'];
  if (typeof given !== 'string' || !sameText(given, expected)) {
    throw new HttpError(401, '교사 PIN이 맞지 않습니다. 화면 위쪽에 PIN을 입력해 주세요.');
  }
}

function sameText(a, b) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function readBody(req) {
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!body || typeof body !== 'object') throw new Error('empty');
    return body;
  } catch {
    throw new HttpError(400, '요청 내용을 읽을 수 없습니다.');
  }
}

// 핸들러를 감싸서, 어떤 오류가 나도 { error: "..." } 형태로 응답한다.
export function handle(fn) {
  return async (req, res) => {
    try {
      await fn(req, res);
    } catch (e) {
      if (e instanceof HttpError) {
        res.status(e.status).json({ error: e.message });
      } else {
        console.error(e);
        res.status(500).json({ error: '서버 오류가 발생했습니다. 잠시 뒤 다시 시도해 주세요.' });
      }
    }
  };
}
