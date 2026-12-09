// PostToolUse 훅: api/, lib/, test/ 안의 .js 파일이 수정되면 테스트를 자동 실행하고 결과를 기록한다.
import { spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import path from 'node:path';

const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const filePath = String(input.tool_input?.file_path || '').replace(/\\/g, '/');
const projectDir = (process.env.CLAUDE_PROJECT_DIR || process.cwd()).replace(/\\/g, '/');

if (!/\/(api|lib|test)\/[^/]+\.js$/.test(filePath)) process.exit(0); // 검사 대상이 아니면 그냥 끝

const result = spawnSync(process.execPath, ['--test'], { cwd: projectDir, encoding: 'utf8' });
const passed = result.status === 0;

const log = path.join(projectDir, '.claude', 'hooks', 'hook.log');
const time = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
appendFileSync(log, `${time}  ${path.basename(filePath)} -> ${passed ? 'PASS' : 'FAIL'}\n`);

if (!passed) {
  const output = `${result.stdout || ''}${result.stderr || ''}`.slice(-1500);
  process.stderr.write(`[훅] 자동 테스트 실패. 수정한 내용을 확인하고 고치거나 되돌려라.\n${output}`);
  process.exit(2); // 2로 끝내면 위 내용이 Claude에게 전달된다
}
