# 시스템 아키텍처

## 🏗️ 전체 구조도

```
┌─────────────────────────────────────────────────────────────────┐
│                         사용자 (고객)                              │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ 1. 멤버십 선택 및 결제
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│                   프론트엔드 (React)                               │
│                  http://localhost:5173                           │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Home.jsx   │  │  Smite.jsx   │  │ Zhonya.jsx   │          │
│  │   (홈페이지)  │  │   (강타 게임)  │  │  (존야 게임)  │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                   │
│  ┌──────────────────────────────────────────────────┐           │
│  │          Membership.jsx (멤버십 페이지)            │           │
│  │  - 플랜 선택 (베이직/프리미엄/VIP)                  │           │
│  │  - 사용자 정보 입력 (이름, 이메일)                 │           │
│  │  - 결제 버튼                                       │           │
│  └──────────────────────────────────────────────────┘           │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ 2. POST /api/payment/membership/complete
                            │    { name, email, membershipType, price }
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│                   백엔드 API (Express)                            │
│                  http://localhost:5000                           │
│                                                                   │
│  ┌──────────────────────────────────────────────────┐           │
│  │         server.js (메인 서버)                      │           │
│  │  - CORS 설정                                       │           │
│  │  - Rate Limiting (15분에 5회)                     │           │
│  │  - 에러 핸들링                                     │           │
│  └────────────────┬─────────────────────────────────┘           │
│                   │                                              │
│  ┌────────────────↓─────────────────────────────────┐           │
│  │      routes/payment.js (라우터)                    │           │
│  │  - 입력 검증 (이름, 이메일 등)                      │           │
│  │  - 결제 정보 처리                                  │           │
│  │  - 날짜 계산 (시작일/만료일)                        │           │
│  └────────────────┬─────────────────────────────────┘           │
│                   │                                              │
│  ┌────────────────↓─────────────────────────────────┐           │
│  │   services/emailService.js (이메일 서비스)         │           │
│  │  - AWS SES SendEmailCommand 실행                  │           │
│  │  - 이메일 템플릿 적용                              │           │
│  └────────────────┬─────────────────────────────────┘           │
│                   │                                              │
│  ┌────────────────↓─────────────────────────────────┐           │
│  │  templates/membershipEmail.js (템플릿)            │           │
│  │  - HTML 이메일 생성                                │           │
│  │  - 텍스트 버전 이메일 생성                         │           │
│  └────────────────┬─────────────────────────────────┘           │
│                   │                                              │
│  ┌────────────────↓─────────────────────────────────┐           │
│  │       config/aws.js (AWS 설정)                    │           │
│  │  - SESClient 초기화                               │           │
│  │  - AWS 인증 정보 로드                             │           │
│  └──────────────────────────────────────────────────┘           │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ 3. SendEmailCommand
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│                    AWS SES (이메일 서비스)                         │
│                                                                   │
│  ┌──────────────────────────────────────────────────┐           │
│  │          Simple Email Service (SES)              │           │
│  │  - 발신자 인증 확인                                │           │
│  │  - 이메일 전송                                     │           │
│  │  - 전송 상태 추적 (MessageId 반환)                 │           │
│  │  - 반송/스팸 모니터링                             │           │
│  └──────────────────────────────────────────────────┘           │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ 4. 이메일 전송
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│                      고객 이메일 수신함                           │
│                                                                   │
│  ┌──────────────────────────────────────────────────┐           │
│  │  📧 멤버십 결제 완료 안내                          │           │
│  │                                                    │           │
│  │  안녕하세요, 홍길동님!                             │           │
│  │                                                    │           │
│  │  [결제 정보]                                       │           │
│  │  - 주문번호: ORD-1234567890                       │           │
│  │  - 멤버십: 프리미엄                                │           │
│  │  - 금액: 9,900원                                   │           │
│  │  - 시작일: 2025.12.10                             │           │
│  │  - 만료일: 2026.01.09                             │           │
│  │                                                    │           │
│  │  [멤버십 혜택]                                     │           │
│  │  ✓ 모든 미니게임 무제한 이용                       │           │
│  │  ✓ 프리미엄 스킨 무료 제공                         │           │
│  │  ✓ 광고 없는 게임 환경                            │           │
│  │  ✓ 우선 고객 지원                                 │           │
│  │                                                    │           │
│  │  [지금 바로 시작하기] 버튼                         │           │
│  └──────────────────────────────────────────────────┘           │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 데이터 흐름

### 1. 사용자 액션
```
사용자가 멤버십 페이지에서 플랜을 선택하고 정보를 입력한 후 "결제하기" 버튼 클릭
```

### 2. 프론트엔드 → 백엔드 요청
```javascript
fetch('http://localhost:5000/api/payment/membership/complete', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: '홍길동',
    email: 'customer@example.com',
    membershipType: '프리미엄',
    price: 9900,
    orderId: 'ORD-1234567890'
  })
})
```

### 3. 백엔드 처리
```
1. 입력 검증
   ├─ 필수 필드 확인 (name, email, membershipType, price)
   └─ 이메일 형식 검증 (정규식)

2. 비즈니스 로직
   ├─ 날짜 계산 (시작일: 오늘, 만료일: 30일 후)
   └─ 주문번호 생성 (없으면 자동 생성)

3. 이메일 전송
   ├─ 템플릿 생성 (HTML + 텍스트)
   ├─ AWS SES에 전송 요청
   └─ MessageId 수신

4. 응답 반환
   └─ 성공/실패 메시지 + 데이터
```

### 4. 백엔드 → AWS SES
```javascript
SendEmailCommand({
  Source: 'no-reply@yourcompany.com',  // 발신자
  Destination: {
    ToAddresses: ['customer@example.com']  // 수신자
  },
  Message: {
    Subject: { Data: '🎉 프리미엄 멤버십 결제가 완료되었습니다' },
    Body: {
      Html: { Data: '<html>...</html>' },
      Text: { Data: '텍스트 버전...' }
    }
  }
})
```

### 5. AWS SES → 고객 이메일
```
AWS SES가 이메일을 처리하여 고객의 이메일 수신함으로 전송
전송 성공 시 MessageId 반환 (예: 010001234567890a-...)
```

### 6. 백엔드 → 프론트엔드 응답
```javascript
{
  success: true,
  message: '멤버십 결제가 완료되었습니다. 이메일을 확인해주세요.',
  data: {
    orderId: 'ORD-1234567890',
    membershipType: '프리미엄',
    startDate: '2025. 12. 10.',
    endDate: '2026. 1. 9.',
    emailSent: true,
    messageId: '010001234567890a-...'
  }
}
```

### 7. 프론트엔드 UI 업데이트
```
성공 메시지 표시: "결제가 완료되었습니다! 이메일을 확인해주세요."
```

---

## 🔐 보안 레이어

### 1. 환경 변수 보호
```
.env 파일 (Git 제외)
├─ AWS_ACCESS_KEY_ID (IAM 액세스 키)
├─ AWS_SECRET_ACCESS_KEY (IAM 시크릿 키)
└─ SENDER_EMAIL (발신자 이메일)
```

### 2. CORS 설정
```javascript
// 허용된 출처만 API 접근 가능
cors({
  origin: process.env.FRONTEND_URL,  // http://localhost:5173
  credentials: true
})
```

### 3. Rate Limiting
```javascript
// 이메일 폭탄 방지
rateLimit({
  windowMs: 15 * 60 * 1000,  // 15분
  max: 5                      // 최대 5회
})
```

### 4. 입력 검증
```javascript
// 백엔드에서 모든 입력 검증
- 필수 필드 확인
- 이메일 형식 검증
- SQL Injection 방지 (ORM 사용 권장)
- XSS 방지 (HTML 이스케이핑)
```

### 5. AWS IAM 권한
```
IAM 사용자
└─ 최소 권한 원칙 (Principle of Least Privilege)
   └─ AmazonSESFullAccess만 부여 (SES 전송만 가능)
```

---

## 📦 의존성 관계

### 프론트엔드
```
React Application
├─ react (UI 라이브러리)
├─ react-router-dom (라우팅)
├─ tailwindcss (스타일링)
└─ vite (빌드 도구)
```

### 백엔드
```
Express Server
├─ express (웹 프레임워크)
├─ @aws-sdk/client-ses (AWS SES 클라이언트)
├─ cors (CORS 처리)
├─ dotenv (환경 변수)
└─ express-rate-limit (요청 제한)
```

### 외부 서비스
```
AWS Services
└─ Amazon SES (이메일 전송)
   ├─ IAM (인증/권한)
   └─ CloudWatch (로그/모니터링)
```

---

## 🚀 확장 가능한 구조

현재 구조는 다음과 같이 확장할 수 있습니다:

### 1. 데이터베이스 추가
```
Backend
├─ models/
│  ├─ User.js (사용자 모델)
│  ├─ Membership.js (멤버십 모델)
│  └─ Payment.js (결제 모델)
└─ database/
   └─ connection.js (DB 연결)
```

### 2. 결제 게이트웨이 연동
```
Backend
└─ services/
   ├─ emailService.js (기존)
   └─ paymentService.js (새로 추가)
      ├─ Toss Payments API
      ├─ Iamport API
      └─ Stripe API
```

### 3. 이메일 큐 시스템
```
AWS Architecture
├─ API Gateway → Lambda (결제 처리)
├─ Lambda → SQS Queue (이메일 큐)
└─ SQS → Lambda (이메일 전송)
```

### 4. 관리자 대시보드
```
Frontend
├─ pages/
│  ├─ admin/
│  │  ├─ Dashboard.jsx (통계)
│  │  ├─ Users.jsx (회원 관리)
│  │  └─ Payments.jsx (결제 내역)
```

### 5. 다중 언어 지원
```
Backend
└─ templates/
   ├─ membershipEmail.ko.js (한국어)
   ├─ membershipEmail.en.js (영어)
   └─ membershipEmail.ja.js (일본어)
```

---

## 🔍 모니터링 포인트

### 1. AWS CloudWatch
- 이메일 전송 성공률
- 이메일 반송률 (5% 이하 유지)
- API 응답 시간
- 에러 로그

### 2. 백엔드 로그
- 결제 요청 수
- 이메일 전송 실패 건수
- Rate limit 도달 횟수
- 입력 검증 실패 건수

### 3. 프론트엔드 분석
- 멤버십 페이지 방문자 수
- 플랜별 선택률
- 결제 완료율 (conversion rate)
- 에러 발생률

---

## 💡 성능 최적화

### 1. 비동기 처리
```javascript
// 이메일 전송을 비동기로 처리
// 사용자는 즉시 응답 받음
async function handlePayment(data) {
  // 결제 처리 (동기)
  const payment = await processPayment(data);
  
  // 이메일 전송 (비동기 - 백그라운드)
  sendEmailAsync(data).catch(err => {
    console.error('이메일 전송 실패:', err);
    // 실패 시 재시도 큐에 추가
  });
  
  // 즉시 응답 반환
  return { success: true, payment };
}
```

### 2. 캐싱
```javascript
// 이메일 템플릿 캐싱
const templateCache = new Map();

function getTemplate(type) {
  if (!templateCache.has(type)) {
    templateCache.set(type, loadTemplate(type));
  }
  return templateCache.get(type);
}
```

### 3. 연결 풀
```javascript
// AWS SES 클라이언트 재사용
// 매번 새로운 클라이언트 생성하지 않음
const sesClient = new SESClient({ /* config */ });

// 모든 요청에서 동일한 클라이언트 사용
export default sesClient;
```

---

## 📊 비용 최적화

### AWS SES 비용 절감
1. **발송량 최적화**: 불필요한 이메일 제거
2. **템플릿 최적화**: 이메일 크기 최소화
3. **반송률 관리**: 유효하지 않은 이메일 주소 제거
4. **리전 선택**: 가장 가까운 리전 사용

### 서버 비용 절감
1. **서버리스 아키텍처**: AWS Lambda 사용 (사용량 기반 과금)
2. **오토스케일링**: 트래픽에 따라 자동 확장
3. **CDN 활용**: 정적 파일은 CloudFront로 제공

---

## 🎯 다음 단계

이 아키텍처를 기반으로 다음과 같이 확장할 수 있습니다:

1. ✅ **기본 구조 완료** (현재)
2. 🔄 **데이터베이스 연동** (MongoDB/PostgreSQL)
3. 🔄 **실제 결제 연동** (토스페이먼츠/아임포트)
4. 🔄 **사용자 인증** (JWT/OAuth)
5. 🔄 **관리자 대시보드** (멤버십 관리)
6. 🔄 **프로덕션 배포** (AWS/Vercel/Netlify)
7. 🔄 **모니터링 설정** (CloudWatch/Sentry)
8. 🔄 **CI/CD 구축** (GitHub Actions)

---

**작성일**: 2025-12-10  
**버전**: 1.0
