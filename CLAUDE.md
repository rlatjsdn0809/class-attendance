# 우리 반 출석부

교사가 날짜별로 학생의 출석·지각·결석을 체크하고, 학생별 기록을 확인하는 웹앱이다.
사용자는 초등 담임교사 1명이고, 학급 학생은 10명 이하다.

## 기술 스택
- 화면: HTML, CSS, JavaScript (빌드 도구·프레임워크 없음) → `public/`
- 서버: Vercel Serverless Functions (Node.js, ESM) → `api/`
- DB: Supabase PostgreSQL, REST API를 `fetch`로 직접 호출 (npm 패키지 없음)
- 테스트: Node 내장 `node --test` → `test/`
- 배포: Vercel / 저장소: GitHub

**외부 npm 패키지를 추가하지 않는다.** 배포 오류를 줄이기 위해 의존성 0개를 유지한다.

## 폴더 구조
- `public/index.html` 날짜별 출석 체크 화면 (목록·입력)
- `public/student.html` 학생별 기록 화면 (상세·수정·삭제)
- `public/common.js` API 호출, PIN 보관, 안내 메시지
- `api/students.js`, `api/attendance.js` API 라우트
- `lib/validate.js` 입력 검증 (순수 함수, 테스트 대상)
- `lib/http.js` 오류 응답, PIN 확인 / `lib/db.js` Supabase 호출
- `supabase/schema.sql` 테이블과 RLS. DB를 바꾸면 이 파일도 고친다

## 규칙
- 화면은 DB에 직접 접근하지 않는다. 모든 읽기·쓰기는 `/api/*`를 거친다.
- 등록·수정·삭제 API는 반드시 `requirePin(req)`로 교사 PIN을 확인한다. 조회 API는 공개한다.
- 모든 입력은 서버에서 `lib/validate.js`로 검증한다. 화면 검증은 보조일 뿐이다.
- 비밀 키(`SUPABASE_SECRET_KEY`)와 PIN(`TEACHER_PIN`)은 Vercel 환경변수에만 둔다.
  코드, 커밋, 로그, 화면 어디에도 실제 값을 쓰지 않는다. `.env*`는 `.gitignore`에 있다.
- DB 오류의 상세 내용은 서버 로그에만 남기고, 사용자에게는 쉬운 안내 문장만 보여 준다.
- 화면에 사용자 입력을 넣을 때는 `textContent`를 쓴다 (`innerHTML` 금지).
- 테스트 데이터에 실명·전화번호를 쓰지 않는다 (별명만).
- 화면 문구는 쉬운 한국어로 쓰고, 오류 문구는 무엇을 하면 되는지 알려 준다. 모바일 화면도 확인한다.

## 작업 방식
- `api/`, `lib/`를 고치면 훅이 `npm test`를 자동 실행한다. 실패하면 고치거나 되돌린다.
- 보안 점검은 `security-reviewer` 서브에이전트에게 맡긴다 (읽기 전용).
- 한 번에 한 가지씩 작게 고치고, 고친 파일과 이유를 짧게 보고한다.
- 확인하지 못한 것은 지어내지 말고 그렇다고 말한다.
- 커밋 메시지는 한국어로 "무엇을 왜"가 드러나게 쓴다. 커밋·푸시는 사람이 요청할 때만 한다.
- `docs/AI활용기록.md`는 사람이 직접 쓰는 기록이므로 수정하지 않는다.
