# 우리 반 출석부

담임교사가 날짜별로 학생의 **출석·지각·결석**을 버튼 한 번으로 체크하고, 학생별 출석 기록을 모아 보는 웹앱입니다.
종이 출석부나 엑셀 대신 휴대폰으로 바로 체크할 수 있게 만들었습니다.

- **배포 주소:** https://class-attendance-eta.vercel.app
- **AI 활용 기록:** [docs/AI활용기록.md](docs/AI활용기록.md)

## 주요 기능
| 화면 | 하는 일 |
|---|---|
| 출석부 (`/`) | 날짜 선택, 학생별 출석·지각·결석 체크, 오늘 합계, 학생 추가 |
| 학생 기록 (`/student.html?id=번호`) | 학생의 날짜별 기록과 합계, 기록 삭제, 이름 바꾸기, 학생 삭제 |

- 조회는 누구나 할 수 있고, 체크·추가·수정·삭제는 **교사 PIN**을 넣어야 합니다.
- 같은 학생·같은 날짜를 다시 누르면 기록이 새로 생기지 않고 상태만 바뀝니다.

## 사용 기술
- 프런트엔드: HTML, CSS, JavaScript (`public/`)
- 백엔드: Vercel Serverless Functions, Node.js (`api/`, `lib/`)
- 데이터베이스: Supabase PostgreSQL + RLS (`supabase/schema.sql`)
- 배포: Vercel / 테스트: Node 내장 테스트 (`test/`)
- 외부 npm 패키지 없음

## API
| 경로 | 메서드 | 하는 일 | PIN |
|---|---|---|---|
| `/api/students` | GET | 학생 목록 (`?id=`이면 한 명) | 필요 없음 |
| `/api/students` | POST / PATCH / DELETE | 학생 추가 / 이름 수정 / 삭제 | 필요 |
| `/api/attendance?date=YYYY-MM-DD` | GET | 그날의 출석 기록 | 필요 없음 |
| `/api/attendance?student_id=번호` | GET | 한 학생의 전체 기록 | 필요 없음 |
| `/api/attendance` | POST | 출석 체크 (있으면 상태 변경) | 필요 |
| `/api/attendance?id=번호` | DELETE | 기록 삭제 | 필요 |

## 데이터베이스
- `students`: id, name(중복 불가, 20자 이하), created_at
- `attendance`: id, student_id(→ students, 학생 삭제 시 함께 삭제), date, status(출석/지각/결석), note, created_at, updated_at
  - 같은 학생·같은 날짜는 하나만 (`unique(student_id, date)`)
- 두 테이블 모두 RLS를 켜고 정책을 두지 않았습니다. 브라우저용 공개 키로는 접근할 수 없고, 서버 환경변수의 비밀 키를 쓰는 API만 DB에 접근합니다.

## 보안과 키 관리
- `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `TEACHER_PIN`은 Vercel 환경변수에만 저장합니다. 코드에는 키 값이 없고, `.gitignore`로 `.env` 파일을 제외했습니다.
- 모든 입력은 서버에서 검증하고(`lib/validate.js`), DB 오류의 상세 내용은 화면에 보여 주지 않습니다.

## 실행 방법
1. Supabase에서 새 프로젝트를 만들고 SQL Editor에서 `supabase/schema.sql`을 실행합니다.
2. GitHub 저장소를 Vercel에서 Import하고(Framework Preset: Other), 환경변수 3개(`SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `TEACHER_PIN`)를 등록한 뒤 Deploy합니다.
3. 테스트: `npm test` (Node.js 20 이상)

## AI 협업 (Claude)
- `CLAUDE.md`: 기술 스택, 폴더 구조, 보안 규칙
- `.claude/settings.json` + `.claude/hooks/run-tests.mjs`: `api/`, `lib/` 수정 시 테스트 자동 실행, 결과를 `hook.log`에 기록
- `.claude/agents/security-reviewer.md`: 읽기 전용(Read, Grep, Glob) 보안 리뷰어
- 자세한 과정과 성찰: [docs/AI활용기록.md](docs/AI활용기록.md)
