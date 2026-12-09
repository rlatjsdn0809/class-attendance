// 두 화면이 함께 쓰는 기능: API 호출, 교사 PIN 보관, 안내 메시지

const PIN_KEY = 'teacherPin';

function getPin() {
  try {
    return sessionStorage.getItem(PIN_KEY) || '';
  } catch {
    return '';
  }
}

function setPin(pin) {
  try {
    if (pin) sessionStorage.setItem(PIN_KEY, pin);
    else sessionStorage.removeItem(PIN_KEY);
  } catch {
    /* 저장이 안 되는 브라우저에서는 무시 */
  }
}

async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (method !== 'GET') headers['x-teacher-pin'] = getPin();
  let res;
  try {
    res = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new Error('인터넷 연결을 확인해 주세요.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `요청을 처리하지 못했습니다. (${res.status})`);
  return data;
}

function showMessage(text, type = 'info') {
  const box = document.getElementById('message');
  box.textContent = text;
  box.className = `message ${type}`;
  box.hidden = !text;
}

function todayString() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// 화면 위쪽 PIN 입력칸 연결
function setupPinBox() {
  const input = document.getElementById('pin');
  const state = document.getElementById('pin-state');
  const render = () => {
    state.textContent = getPin() ? '교사 모드: 체크·수정 가능' : '보기 전용: PIN을 넣으면 체크할 수 있어요';
  };
  input.value = getPin();
  document.getElementById('pin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    setPin(input.value.trim());
    render();
    showMessage(getPin() ? 'PIN을 저장했습니다. 실제로 맞는지는 처음 체크할 때 확인됩니다.' : 'PIN을 지웠습니다.', 'info');
  });
  render();
}
