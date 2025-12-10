# 멤버십 이메일 전송 백엔드

AWS SES를 활용한 멤버십 결제 이메일 자동 전송 API

## 🚀 시작하기

### 1. 패키지 설치
```bash
cd backend
npm install
```

### 2. 환경 변수 설정
`.env.example`을 복사하여 `.env` 파일 생성:
```bash
cp .env.example .env
```

`.env` 파일을 열어 실제 값으로 수정:
- AWS_ACCESS_KEY_ID: AWS IAM 액세스 키
- AWS_SECRET_ACCESS_KEY: AWS IAM 시크릿 키
- SENDER_EMAIL: 인증된 발신자 이메일

### 3. 서버 실행

#### 개발 모드 (nodemon)
```bash
npm run dev
```

#### 프로덕션 모드
```bash
npm start
```

서버가 `http://localhost:5000`에서 실행됩니다.

## 📡 API 엔드포인트

### 1. 결제 완료 및 이메일 전송
```http
POST /api/payment/membership/complete
Content-Type: application/json

{
  "name": "홍길동",
  "email": "customer@example.com",
  "membershipType": "프리미엄 멤버십",
  "price": 9900,
  "orderId": "ORD-12345",
  "paymentMethod": "card"
}
```

**응답 예시:**
```json
{
  "success": true,
  "message": "멤버십 결제가 완료되었습니다. 이메일을 확인해주세요.",
  "data": {
    "orderId": "ORD-12345",
    "membershipType": "프리미엄 멤버십",
    "startDate": "2025. 12. 10.",
    "endDate": "2026. 1. 9.",
    "emailSent": true,
    "messageId": "010001234567890a-..."
  }
}
```

### 2. 테스트 이메일 전송
```http
POST /api/payment/test-email
Content-Type: application/json

{
  "email": "test@example.com"
}
```

### 3. 헬스 체크
```http
GET /health
```

## 🧪 테스트

### curl로 테스트
```bash
# 테스트 이메일 전송 (발신자와 수신자 모두 SES에서 인증된 이메일이어야 함)
curl -X POST http://localhost:5000/api/payment/test-email \
  -H "Content-Type: application/json" \
  -d '{"email":"your-verified-email@example.com"}'
```

### Postman으로 테스트
1. Postman 열기
2. POST 요청 생성: `http://localhost:5000/api/payment/membership/complete`
3. Body > raw > JSON 선택
4. 위의 예시 JSON 데이터 입력
5. Send 클릭

## 📁 프로젝트 구조

```
backend/
├── server.js                # 메인 서버
├── routes/
│   └── payment.js           # 결제 관련 라우트
├── services/
│   └── emailService.js      # 이메일 전송 로직
├── config/
│   └── aws.js               # AWS SES 클라이언트 설정
├── templates/
│   └── membershipEmail.js   # 이메일 HTML 템플릿
├── .env                     # 환경 변수 (Git 제외)
├── .env.example             # 환경 변수 예시
├── package.json
└── README.md
```

## ⚠️ 주의사항

### AWS SES 샌드박스 모드
- 기본적으로 SES는 샌드박스 모드로 시작
- 샌드박스에서는 **인증된 이메일 주소로만** 전송 가능
- 프로덕션 사용을 위해서는 AWS에 샌드박스 해제 신청 필요

### 보안
- `.env` 파일은 절대 Git에 커밋하지 마세요
- AWS 액세스 키는 안전하게 보관하세요
- 프로덕션에서는 IAM 역할 사용 권장

## 🔧 문제 해결

### 이메일이 전송되지 않을 때
1. AWS SES 샌드박스 모드 확인
2. 발신자 이메일이 SES에서 인증되었는지 확인
3. 수신자 이메일도 인증되었는지 확인 (샌드박스 모드일 경우)
4. AWS CloudWatch Logs 확인
5. 환경 변수가 올바르게 설정되었는지 확인

### Rate Limit 에러
- 15분 내 5회 이상 요청 시 발생
- 테스트 시 잠시 대기 후 재시도
- 프로덕션에서는 설정 조정 가능

## 📚 추가 문서

상세한 가이드는 `/workspace/MEMBERSHIP_EMAIL_GUIDE.md`를 참고하세요.
