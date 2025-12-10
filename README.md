# Aladin Test - GitHub User Search

GitHub REST API를 활용한 사용자 검색 애플리케이션

## 주요 기능

### 검색 기능
1. 사용자 또는 조직만 검색
2. 계정 이름, 성명 또는 메일로 검색
3. 사용자가 소유한 리포지토리 수로 검색
4. 위치별 검색
5. 사용 언어로 검색
6. 개인 계정을 만든 시점별 검색
7. 팔로워 수로 검색
8. 후원 가능 여부를 기준으로 검색

### 기타 기능
- 정렬: 기본, followers, repositories, joined + DESC/ASC
- 페이징: SSR 첫 페이지 + CSR 무한 스크롤
- 아바타 렌더링: HTML5 Canvas
- Rate Limit 모니터링 및 재시도
- 다크 모드 지원 (시스템 설정 연동)
- 반응형 디자인 (SM/MD/LG/XL)

## 기술 스택

- **프레임워크**: Next.js 14+ (App Router)
- **언어**: TypeScript (ES2023)
- **스타일링**: MUI + Tailwind CSS
- **상태 관리**: Redux Toolkit
- **테스트**: Jest + Cypress
- **빌드 도구**: pnpm + Turbo
- **린팅**: ESLint + Prettier

## 프로젝트 구조

```
aladin-test/
├── apps/
│   └── web/                    # Next.js 애플리케이션
│       ├── src/
│       │   ├── app/            # App Router 페이지
│       │   ├── features/       # 기능별 모듈
│       │   │   └── search/     # 검색 기능
│       │   ├── store/          # Redux 상태 관리
│       │   ├── providers/      # Context Providers
│       │   └── styles/         # 전역 스타일
│       └── cypress/            # E2E 테스트
├── packages/
│   ├── shared/                 # 공유 유틸리티 및 타입
│   ├── ui/                     # 공유 UI 컴포넌트
│   └── config/                 # 공유 설정
└── turbo.json                  # Turbo 설정
```

## 시작하기

### 1. 의존성 설치

```bash
pnpm install
```

### 2. 환경 변수 설정

`apps/web/.env.local` 파일을 생성하고 다음 변수를 설정하세요:

```env
GITHUB_TOKEN=your_github_token_here
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

GitHub Personal Access Token은 [여기](https://github.com/settings/tokens)에서 생성할 수 있습니다.

### 3. 개발 서버 실행

```bash
pnpm dev
```

브라우저에서 `http://localhost:3000`을 열어 확인하세요.

### 4. 빌드

```bash
pnpm build
```

### 5. 테스트

```bash
# 유닛 테스트
pnpm test

# E2E 테스트
pnpm test:e2e

# Cypress GUI 실행
cd apps/web && pnpm cypress open
```

### 6. 린트 및 포맷

```bash
# 린트
pnpm lint

# 포맷
pnpm format
```

## 아키텍처

### Clean Architecture + Modularity
- **Features**: 기능별로 모듈화된 구조
- **Shared**: 공유 유틸리티 및 타입
- **Store**: Redux Toolkit을 통한 전역 상태 관리

### SSR + CSR 하이브리드
- 첫 페이지는 SSR로 렌더링하여 SEO 및 초기 로딩 속도 최적화
- 이후 페이지는 CSR 무한 스크롤로 사용자 경험 향상

## 주요 컴포넌트

- `SearchFilters`: 8가지 검색 필터 UI
- `UserList`: 사용자 목록 및 무한 스크롤
- `UserCard`: 사용자 카드 컴포넌트
- `AvatarCanvas`: HTML5 Canvas를 통한 아바타 렌더링
- `RateLimitDisplay`: API Rate Limit 모니터링

## 실행 및 테스트 방법

### 개발 환경 실행

```bash
# 1. 의존성 설치
pnpm install

# 2. 환경 변수 설정
# apps/web/.env.local 파일 생성
echo "GITHUB_TOKEN=your_token_here" > apps/web/.env.local
echo "NEXT_PUBLIC_BASE_URL=http://localhost:3000" >> apps/web/.env.local

# 3. 개발 서버 실행
pnpm dev

# 브라우저에서 http://localhost:3000 접속
```

### 프로덕션 빌드

```bash
# 빌드
pnpm build

# 프로덕션 서버 실행
cd apps/web
pnpm start
```

### 테스트 실행

#### Jest 유닛 테스트

```bash
# 모든 테스트 실행
pnpm test

# 특정 파일 테스트
pnpm test searchSlice

# Watch 모드
pnpm test --watch

# Coverage 리포트 생성
pnpm test --coverage
```

**테스트 커버리지:**
- 검색 쿼리, 정렬, 페이징 로직
- 데이터 매핑 및 표시 안전성
- Redux 상태 관리
- 유틸리티 함수

#### Cypress E2E 테스트

```bash
# 헤드리스 모드로 실행
pnpm test:e2e

# Cypress GUI 실행
cd apps/web
pnpm cypress open

# 특정 테스트 파일 실행
pnpm cypress run --spec "cypress/e2e/search.cy.ts"
```

**E2E 테스트 항목:**
- 검색 기능 통합 테스트
- 필터링 기능 테스트
- 무한 스크롤 (CSR 페이징) 테스트
- SSR/CSR 경계 로직 테스트

### 린트 및 포맷

```bash
# ESLint 실행
pnpm lint

# 자동 수정
pnpm lint --fix

# Prettier 포맷
pnpm format

# 특정 파일만 포맷
pnpm format "apps/web/src/**/*.{ts,tsx}"
```

## 구현 스펙 명세

### 검색 기능

#### 1. 사용자 또는 조직만 검색
- **필터**: `type:user` 또는 `type:org`
- **구현**: `SearchFilters` 컴포넌트의 Select 드롭다운

#### 2. 계정 이름, 성명 또는 메일로 검색
- **필터**: `"keyword" in:name` 또는 `"email" in:email`
- **구현**: TextField 입력 필드

#### 3. 리포지토리 수로 검색
- **필터**: `repos:>10`, `repos:<100`, `repos:10..50`
- **구현**: TextField with helper text

#### 4. 위치별 검색
- **필터**: `location:"Seoul"`
- **구현**: TextField 입력

#### 5. 사용 언어로 검색
- **필터**: `language:JavaScript`
- **구현**: TextField 입력

#### 6. 계정 생성 시점별 검색
- **필터**: `created:>2020-01-01`, `created:<2023-12-31`
- **구현**: TextField with date format helper

#### 7. 팔로워 수로 검색
- **필터**: `followers:>100`, `followers:<1000`
- **구현**: TextField with helper text

#### 8. 후원 가능 여부 기준 검색
- **필터**: `is:sponsorable`
- **구현**: Checkbox

### 정렬 기능

- **옵션**: `default`, `followers`, `repositories`, `joined`
- **순서**: `asc` (오름차순), `desc` (내림차순)
- **구현**: Redux `setSort`, `setOrder` actions

### 페이징 처리

#### SSR (Server-Side Rendering)
- **첫 페이지**: `apps/web/src/app/search/page.tsx`에서 서버 사이드 렌더링
- **데이터 페칭**: `buildGitHubSearchParams`로 쿼리 생성 후 API 호출
- **하이드레이션**: `SearchPage` 컴포넌트에서 `initialData`를 Redux에 주입

#### CSR (Client-Side Rendering)
- **무한 스크롤**: `IntersectionObserver` API 사용
- **페이지 증가**: `nextPage` action으로 페이지 번호 증가
- **데이터 추가**: `setResults` action의 `append: true` 옵션

### 데이터 매핑 및 표시 안전성

#### Null/Undefined 처리
- 모든 선택적 필드에 대해 조건부 렌더링
- `UserCard` 컴포넌트에서 `name`, `bio`, `location`, `company` 등 null 체크

#### 숫자 포맷팅
- `toLocaleString()` 사용하여 천 단위 구분자 표시
- 0 값도 올바르게 표시

#### 에러 처리
- API 에러 시 사용자 친화적 메시지 표시
- Rate Limit 초과 시 재시도 로직

### 아바타 렌더링

- **기술**: HTML5 Canvas API
- **구현**: `AvatarCanvas` 컴포넌트
- **특징**: 원형 클리핑, 에러 시 기본 아바타 표시

### Rate Limit 처리

- **모니터링**: API 응답 헤더에서 `x-ratelimit-*` 파싱
- **표시**: `RateLimitDisplay` 컴포넌트로 시각적 표시
- **재시도**: `retryWithBackoff` 유틸리티 함수 (구현 예정)

## MUI와 Tailwind CSS 같이 사용할 때 주의할 점

### 1. Tailwind Preflight 비활성화

**설정 위치**: `apps/web/tailwind.config.js`

```javascript
corePlugins: {
  preflight: false, // MUI와 충돌 방지
}
```

**이유**: Tailwind의 `preflight`는 기본 스타일을 리셋하는데, MUI의 `CssBaseline`과 충돌할 수 있습니다.

### 2. 스타일 우선순위 관리

**권장 패턴:**
- **MUI 컴포넌트**: MUI의 `sx` prop 또는 `styled` API 사용
- **레이아웃**: Tailwind CSS 클래스 사용
- **커스텀 스타일**: Tailwind의 `@apply` 지시어 사용

**예시:**
```tsx
// ✅ 좋은 예: MUI 컴포넌트는 sx, 레이아웃은 Tailwind
<Paper
  sx={{ borderRadius: 2 }} // MUI 스타일
  className="p-4 mb-6"     // Tailwind 레이아웃
>
  <Box className="flex items-center gap-4"> {/* Tailwind */}
    <Typography sx={{ color: 'primary.main' }}> {/* MUI */}
      Content
    </Typography>
  </Box>
</Paper>

// ❌ 나쁜 예: 같은 속성을 두 곳에서 정의
<Box className="p-4" sx={{ padding: 2 }}> {/* 충돌 가능 */}
```

### 3. 다크 모드 처리

**MUI 테마**: `ThemeProvider`에서 시스템 설정 감지
**Tailwind**: MUI 테마와 동기화 필요 시 `dark:` variant 사용

```tsx
// MUI 테마 기반 다크 모드
<Box sx={{ bgcolor: 'background.paper' }}>
  {/* MUI는 자동으로 다크 모드 적용 */}
</Box>

// Tailwind 다크 모드 (필요시)
<div className="bg-white dark:bg-gray-800">
  {/* Tailwind는 수동으로 다크 모드 클래스 필요 */}
</div>
```

### 4. 폰트 설정 통일

**MUI와 Tailwind 모두 동일한 폰트 스택 사용:**

```javascript
// tailwind.config.js
fontFamily: {
  sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', '"Noto Sans"', 'sans-serif'],
}

// ThemeProvider.tsx
typography: {
  fontFamily: [
    '-apple-system',
    'BlinkMacSystemFont',
    '"Segoe UI"',
    'Roboto',
    '"Noto Sans"',
    'sans-serif',
  ].join(','),
}
```

### 5. Breakpoint 통일

**MUI와 Tailwind breakpoint 값 일치:**

```javascript
// tailwind.config.js (기본값 사용)
// sm: 640px, md: 768px, lg: 1024px, xl: 1280px

// ThemeProvider.tsx
breakpoints: {
  values: {
    xs: 0,
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
  },
}
```

### 6. z-index 충돌 방지

**MUI 모달/다이얼로그**: 기본 z-index가 높음 (1300+)
**Tailwind**: 기본 z-index 유틸리티 사용 시 충돌 가능

**해결책**: MUI 컴포넌트는 MUI의 z-index 시스템 사용

### 7. CSS-in-JS vs Utility Classes

**권장 접근:**
- **MUI 컴포넌트 내부 스타일**: `sx` prop 사용
- **컴포넌트 레이아웃**: Tailwind 클래스 사용
- **복잡한 스타일 로직**: MUI `styled` API 사용

**예시:**
```tsx
// ✅ 좋은 예
<Paper
  sx={{ borderRadius: 3 }}           // MUI 스타일
  className="p-4 flex flex-col gap-4" // Tailwind 레이아웃
>
  <Typography sx={{ color: 'primary.main' }}> {/* MUI */}
    Title
  </Typography>
</Paper>
```

### 8. 성능 최적화

**MUI 최적화:**
```javascript
// next.config.js
experimental: {
  optimizePackageImports: ['@mui/material', '@mui/icons-material'],
}
```

**Tailwind 최적화:**
- `content` 경로 정확히 지정하여 불필요한 CSS 제거
- 프로덕션 빌드 시 PurgeCSS 자동 실행

### 9. 타입 안전성

**MUI**: TypeScript 타입 완벽 지원
**Tailwind**: `tailwind-merge`와 `clsx` 사용 권장

```tsx
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// 클래스 병합 시 충돌 방지
const className = twMerge(clsx('p-4', condition && 'p-6'));
```

### 10. 테스트 시 주의사항

**Jest 설정:**
- `@emotion/jest` 사용하여 MUI 스타일 테스트
- Tailwind 클래스는 테스트에서 문자열로 확인

## 라이선스

MIT

