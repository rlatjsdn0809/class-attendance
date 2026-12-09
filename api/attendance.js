// /api/attendance — 날짜별·학생별 출석 조회, 출석 체크(등록·수정), 기록 삭제
import { db } from '../lib/db.js';
import { HttpError, check, handle, readBody, requirePin } from '../lib/http.js';
import { validateDate, validateId, validateNote, validateStatus } from '../lib/validate.js';

const FIELDS = 'select=id,student_id,date,status,note,updated_at';

export default handle(async (req, res) => {
  const { id, date, student_id: studentId } = req.query || {};

  if (req.method === 'GET') {
    if (date !== undefined) {
      check(validateDate(date));
      return res.status(200).json(await db(`attendance?${FIELDS}&date=eq.${date}`));
    }
    if (studentId !== undefined) {
      check(validateId(studentId));
      return res.status(200).json(await db(`attendance?${FIELDS}&student_id=eq.${Number(studentId)}&order=date.desc`));
    }
    throw new HttpError(400, '날짜(date)나 학생 번호(student_id)를 함께 보내 주세요.');
  }

  // 같은 학생·같은 날짜 기록이 있으면 상태를 바꾸고, 없으면 새로 만든다.
  if (req.method === 'POST') {
    requirePin(req);
    const body = readBody(req);
    check(validateId(body.student_id));
    check(validateDate(body.date));
    check(validateStatus(body.status));
    check(validateNote(body.note));
    const rows = await db('attendance?on_conflict=student_id,date', {
      method: 'POST',
      body: {
        student_id: Number(body.student_id),
        date: body.date,
        status: body.status,
        note: body.note ? body.note.trim() : null,
      },
      prefer: 'resolution=merge-duplicates,return=representation',
      messages: { missing: '없는 학생입니다. 화면을 새로고침해 주세요.' },
    });
    return res.status(200).json(rows[0]);
  }

  if (req.method === 'DELETE') {
    requirePin(req);
    check(validateId(id));
    const rows = await db(`attendance?id=eq.${Number(id)}`, { method: 'DELETE', prefer: 'return=representation' });
    if (!rows.length) throw new HttpError(404, '기록을 찾을 수 없습니다.');
    return res.status(200).json({ deleted: rows[0].id });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  throw new HttpError(405, '지원하지 않는 요청입니다.');
});
