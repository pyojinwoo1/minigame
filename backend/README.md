# 멤버십 결제 이메일 자동 발송 백엔드

AWS SES를 활용한 멤버십 결제 확인 이메일 자동 발송 시스템

## 🚀 빠른 시작

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

```bash
# .env.example을 복사하여 .env 파일 생성
cp .env.example .env

# .env 파일을 열어서 실제 값으로 수정
```

`.env` 파일에 다음 정보를 입력하세요:

```env
AWS_REGION=ap-northeast-2
AWS_ACCESS_KEY_ID=your_actual_access_key
AWS_SECRET_ACCESS_KEY=your_actual_secret_key
SENDER_EMAIL=support@yourcompany.com
COMPANY_NAME=회사명
PORT=3000
```

### 3. 이메일 발송 테스트

```bash
# test-email.js 파일에서 이메일 주소를 실제 주소로 변경 후 실행
npm run test
```

### 4. 서버 실행

```bash
# 개발 모드 (자동 재시작)
npm run dev

# 프로덕션 모드
npm start
```

## 📋 API 엔드포인트

### Health Check
```bash
GET /health
```

**응답:**
```json
{
  "status": "OK",
  "timestamp": "2025-12-10T12:00:00.000Z",
  "service": "Membership Email Service",
  "version": "1.0.0"
}
```

### 설정 확인 (개발용)
```bash
GET /api/config-check
```

**응답:**
```json
{
  "configured": true,
  "region": "ap-northeast-2",
  "senderEmail": "support@yourcompany.com",
  "hasAccessKey": true,
  "hasSecretKey": true
}
```

### 멤버십 결제 이메일 발송
```bash
POST /api/membership/payment-complete
Content-Type: application/json

{
  "customerEmail": "customer@example.com",
  "customerName": "홍길동",
  "membershipType": "Premium",
  "paymentAmount": "29,900",
  "orderId": "ORD-20231210-12345"
}
```

**성공 응답:**
```json
{
  "success": true,
  "message": "멤버십 결제가 완료되었고 이메일이 발송되었습니다.",
  "data": {
    "messageId": "01000192...",
    "orderId": "ORD-20231210-12345",
    "sentTo": "customer@example.com",
    "sentAt": "2025-12-10T12:00:00.000Z"
  }
}
```

**실패 응답:**
```json
{
  "success": false,
  "message": "필수 정보가 누락되었습니다.",
  "required": ["customerEmail", "customerName", "membershipType", "paymentAmount", "orderId"]
}
```

## 🧪 테스트 예시

### curl로 테스트
```bash
curl -X POST http://localhost:3000/api/membership/payment-complete \
  -H "Content-Type: application/json" \
  -d '{
    "customerEmail": "test@example.com",
    "customerName": "홍길동",
    "membershipType": "Premium",
    "paymentAmount": "29,900",
    "orderId": "TEST-12345"
  }'
```

### JavaScript/Fetch로 테스트
```javascript
const response = await fetch('http://localhost:3000/api/membership/payment-complete', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    customerEmail: 'test@example.com',
    customerName: '홍길동',
    membershipType: 'Premium',
    paymentAmount: '29,900',
    orderId: 'TEST-12345',
  }),
});

const result = await response.json();
console.log(result);
```

## 🔒 보안

### API 키 설정 (선택사항)

프론트엔드에서 API를 호출할 때 인증을 추가하려면:

1. `.env`에 API 키 추가:
```env
BACKEND_API_KEY=your_secure_random_api_key_here
```

2. 프론트엔드에서 헤더에 API 키 포함:
```javascript
fetch('http://localhost:3000/api/membership/payment-complete', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': 'your_secure_random_api_key_here',
  },
  body: JSON.stringify({...}),
});
```

### Rate Limiting

- 15분당 IP별 최대 10번 요청 제한
- 남용 방지를 위해 자동 적용됨

## 📁 프로젝트 구조

```
backend/
├── services/
│   └── emailService.js    # AWS SES 이메일 발송 로직
├── server.js              # Express 서버
├── test-email.js          # 이메일 발송 테스트 스크립트
├── package.json
├── .env.example           # 환경 변수 예시
├── .env                   # 실제 환경 변수 (Git에 커밋 안됨)
└── README.md
```

## ⚙️ AWS SES 설정

자세한 AWS SES 설정 방법은 프로젝트 루트의 `AWS_EMAIL_GUIDE.md`를 참조하세요.

### 필수 단계:
1. AWS SES에서 발신자 이메일 인증
2. IAM 사용자 생성 및 SES 권한 부여
3. Access Key 발급
4. Sandbox 모드 해제 (프로덕션 배포 시)

## 🐛 문제 해결

### 이메일이 발송되지 않는 경우

1. **AWS 인증 정보 확인**
   ```bash
   npm run test
   ```
   환경 변수가 제대로 설정되었는지 확인

2. **AWS SES 발신자 이메일 인증 확인**
   - AWS Console → SES → Verified identities
   - 발신자 이메일이 "Verified" 상태인지 확인

3. **Sandbox 모드 확인**
   - Sandbox 모드에서는 인증된 이메일로만 발송 가능
   - 프로덕션에서는 반드시 Sandbox 모드 해제 필요

4. **AWS 리전 확인**
   - `.env`의 `AWS_REGION`이 올바른지 확인
   - SES를 설정한 리전과 일치해야 함

### 이메일이 스팸함으로 가는 경우

- SPF, DKIM 레코드 설정
- AWS SES에서 도메인 인증 (이메일 주소 대신)
- 발신자 평판 관리

## 📞 지원

문제가 발생하면 다음을 확인하세요:
1. `AWS_EMAIL_GUIDE.md` - 상세한 설정 가이드
2. AWS SES 콘솔의 에러 로그
3. 서버 콘솔 로그

## 📝 라이센스

MIT
