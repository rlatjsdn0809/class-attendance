import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateDate, validateId, validateName, validateNote, validateStatus } from '../lib/validate.js';

test('이름: 빈칸과 20자 초과는 거부', () => {
  assert.equal(validateName('별님'), null);
  assert.notEqual(validateName(''), null);
  assert.notEqual(validateName('   '), null);
  assert.notEqual(validateName('가'.repeat(21)), null);
  assert.notEqual(validateName(123), null);
});

test('날짜: 형식과 실제 존재 여부 확인', () => {
  assert.equal(validateDate('2026-12-09'), null);
  assert.notEqual(validateDate('2026-13-01'), null);
  assert.notEqual(validateDate('2026-02-30'), null);
  assert.notEqual(validateDate('12/09/2026'), null);
});

test('상태: 출석·지각·결석만 허용', () => {
  for (const s of ['출석', '지각', '결석']) assert.equal(validateStatus(s), null);
  assert.notEqual(validateStatus('조퇴'), null);
});

test('번호: 양의 정수만 허용', () => {
  assert.equal(validateId('3'), null);
  assert.notEqual(validateId('0'), null);
  assert.notEqual(validateId('1;drop'), null);
  assert.notEqual(validateId('1.5'), null);
});

test('메모: 비어 있어도 되고 100자까지', () => {
  assert.equal(validateNote(undefined), null);
  assert.equal(validateNote('병원'), null);
  assert.notEqual(validateNote('가'.repeat(101)), null);
});
