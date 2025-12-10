# Web Application

Next.js 기반 GitHub 사용자 검색 애플리케이션

## 환경 변수

`.env.local` 파일을 생성하고 다음 변수를 설정하세요:

```env
GITHUB_TOKEN=your_github_token_here
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

## 개발

```bash
pnpm dev
```

## 빌드

```bash
pnpm build
pnpm start
```

## 테스트

```bash
# Jest 유닛 테스트
pnpm test

# Cypress E2E 테스트
pnpm test:e2e

# Cypress GUI
pnpm cypress open
```

