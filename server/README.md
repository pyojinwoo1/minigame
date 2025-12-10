# 멤버십 결제 이메일 전송 서버

AWS SES를 사용하여 멤버십 결제 완료 시 고객에게 자동으로 이메일을 전송하는 백엔드 서버입니다.

## 🚀 시작하기

### 1. 의존성 설치

```bash
cd server
npm install
```

### 2. AWS SES 설정

#### 2.1 AWS 계정 설정

1. AWS 콘솔에 로그인
2. IAM 서비스로 이동
3. 사용자 생성 또는 기존 사용자 선택
4. `AmazonSESFullAccess` 권한 부여 (또는 필요한 SES 권한만 부여)
5. 액세스 키 ID와 시크릿 액세스 키 생성 및 저장

#### 2.2 SES 이메일 인증

**샌드박스 환경 (테스트용):**
- AWS SES 콘솔 → Verified identities → Create identity
- Email address 선택
- 발신용 이메일 주소 입력 및 인증
- 수신용 이메일 주소도 인증 필요 (샌드박스에서는 인증된 이메일로만 전송 가능)

**프로덕션 환경:**
- 샌드박스 제한 해제 요청: SES 콘솔 → Account dashboard → Request production access
- 또는 도메인 인증: Domain identity를 생성하여 도메인 전체 인증

#### 2.3 환경 변수 설정

`.env.example` 파일을 복사하여 `.env` 파일 생성:

```bash
cp .env.example .env
```

`.env` 파일을 다음과 같이 수정:

```env
AWS_REGION=ap-northeast-2
AWS_ACCESS_KEY_ID=your-actual-access-key-id
AWS_SECRET_ACCESS_KEY=your-actual-secret-access-key
FROM_EMAIL=your-verified-email@yourcompany.com
COMPANY_NAME=회사명
PORT=3001
```

### 3. 서버 실행

**개발 모드 (자동 재시작):**
```bash
npm run dev
```

**프로덕션 모드:**
```bash
npm start
```

서버는 기본적으로 `http://localhost:3001`에서 실행됩니다.

## 📡 API 엔드포인트

### POST `/api/membership/payment-email`

멤버십 결제 완료 이메일을 전송합니다.

**Request Body:**
```json
{
  "customerEmail": "customer@example.com",
  "customerName": "홍길동",
  "membershipType": "프리미엄",
  "paymentAmount": 19900,
  "paymentDate": "2024-01-15T10:30:00.000Z" // 선택사항, 없으면 현재 시간 사용
}
```

**Response (성공):**
```json
{
  "success": true,
  "message": "이메일이 성공적으로 전송되었습니다.",
  "messageId": "0100018a-1234-5678-9abc-def012345678-000000"
}
```

**Response (실패):**
```json
{
  "success": false,
  "message": "이메일 전송 중 오류가 발생했습니다.",
  "error": "Error message"
}
```

### GET `/health`

서버 상태 확인

**Response:**
```json
{
  "status": "ok",
  "service": "membership-payment-email-service"
}
```

## 🔒 보안 고려사항

1. **환경 변수 보호**: `.env` 파일은 절대 Git에 커밋하지 마세요.
2. **AWS 자격 증명**: 프로덕션에서는 IAM 역할을 사용하는 것을 권장합니다.
3. **CORS 설정**: 프로덕션에서는 특정 도메인만 허용하도록 CORS를 설정하세요.
4. **Rate Limiting**: 실제 사용 시 rate limiting을 추가하는 것을 권장합니다.

## 🛠️ 문제 해결

### 이메일이 전송되지 않는 경우

1. **AWS 자격 증명 확인**: `.env` 파일의 AWS 키가 올바른지 확인
2. **이메일 인증 확인**: SES 콘솔에서 발신 이메일이 인증되었는지 확인
3. **샌드박스 제한**: 샌드박스 환경에서는 인증된 이메일로만 전송 가능
4. **리전 확인**: AWS_REGION이 올바른지 확인 (ap-northeast-2 = 서울)

### CORS 오류

프론트엔드와 백엔드가 다른 포트에서 실행되는 경우, `server.js`의 CORS 설정을 확인하세요.

## 📝 추가 기능 확장

- 이메일 템플릿 커스터마이징: `services/emailService.js`의 HTML 템플릿 수정
- 여러 언어 지원: 언어별 템플릿 추가
- 첨부 파일: 영수증 PDF 첨부 기능 추가
- 이메일 큐: 대량 전송을 위한 큐 시스템 (SQS + Lambda) 추가
