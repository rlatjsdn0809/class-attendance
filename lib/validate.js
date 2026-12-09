// 입력 검증 함수 모음. 문제가 없으면 null, 있으면 사용자에게 보여 줄 오류 문장을 돌려준다.

export const STATUSES = ['출석', '지각', '결석'];

export function validateName(name) {
  if (typeof name !== 'string' || name.trim().length === 0) return '이름을 입력해 주세요.';
  if (name.trim().length > 20) return '이름은 20자 이하로 입력해 주세요.';
  return null;
}

export function validateDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return '날짜 형식이 올바르지 않습니다. (예: 2026-12-09)';
  }
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== date) {
    return '존재하지 않는 날짜입니다.';
  }
  return null;
}

export function validateStatus(status) {
  return STATUSES.includes(status) ? null : '상태는 출석, 지각, 결석 중 하나여야 합니다.';
}

export function validateId(id) {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? null : '잘못된 번호입니다.';
}

export function validateNote(note) {
  if (note === undefined || note === null || note === '') return null;
  if (typeof note !== 'string') return '메모 형식이 올바르지 않습니다.';
  if (note.length > 100) return '메모는 100자 이하로 입력해 주세요.';
  return null;
}
