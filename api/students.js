// /api/students — 학생 목록·상세 조회, 등록, 이름 수정, 삭제
import { db } from '../lib/db.js';
import { HttpError, check, handle, readBody, requirePin } from '../lib/http.js';
import { validateId, validateName } from '../lib/validate.js';

const DUPLICATE = { duplicate: '이미 등록된 이름입니다.' };

export default handle(async (req, res) => {
  const { id } = req.query || {};

  if (req.method === 'GET') {
    if (id !== undefined) {
      check(validateId(id));
      const rows = await db(`students?select=id,name,created_at&id=eq.${Number(id)}`);
      if (!rows.length) throw new HttpError(404, '학생을 찾을 수 없습니다.');
      return res.status(200).json(rows[0]);
    }
    const rows = await db('students?select=id,name,created_at&order=name.asc');
    return res.status(200).json(rows);
  }

  if (req.method === 'POST') {
    requirePin(req);
    const { name } = readBody(req);
    check(validateName(name));
    const rows = await db('students', {
      method: 'POST',
      body: { name: name.trim() },
      prefer: 'return=representation',
      messages: DUPLICATE,
    });
    return res.status(201).json(rows[0]);
  }

  if (req.method === 'PATCH') {
    requirePin(req);
    check(validateId(id));
    const { name } = readBody(req);
    check(validateName(name));
    const rows = await db(`students?id=eq.${Number(id)}`, {
      method: 'PATCH',
      body: { name: name.trim() },
      prefer: 'return=representation',
      messages: DUPLICATE,
    });
    if (!rows.length) throw new HttpError(404, '학생을 찾을 수 없습니다.');
    return res.status(200).json(rows[0]);
  }

  if (req.method === 'DELETE') {
    requirePin(req);
    check(validateId(id));
    const rows = await db(`students?id=eq.${Number(id)}`, { method: 'DELETE', prefer: 'return=representation' });
    if (!rows.length) throw new HttpError(404, '학생을 찾을 수 없습니다.');
    return res.status(200).json({ deleted: rows[0].id });
  }

  res.setHeader('Allow', 'GET, POST, PATCH, DELETE');
  throw new HttpError(405, '지원하지 않는 요청입니다.');
});
