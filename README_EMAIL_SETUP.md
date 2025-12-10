# 멤버십 결제 이메일 자동 전송 기능 구현 가이드

## 개요
이 프로젝트는 AWS SES(Simple Email Service)를 사용하여 멤버십 결제 완료 시 고객에게 자동으로 이메일을 전송하는 기능을 구현합니다.

## 구현된 기능
1. ✅ AWS SES 설정 가이드
2. ✅ 백엔드 서버 (Node.js/Express)
3. ✅ 이메일 전송 API
4. ✅ 프론트엔드 멤버십 결제 페이지
5. ✅ 결제 완료 시 자동 이메일 전송

## 설치 및 실행 방법

### 1. 백엔드 서버 설정

```bash
# 서버 디렉토리로 이동
cd server

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env
# .env 파일을 열어서 AWS 자격 증명 정보 입력
```

`.env` 파일에 다음 정보를 입력하세요:
```env
AWS_REGION=ap-northeast-2
AWS_ACCESS_KEY_ID=your_access_key_id_here
AWS_SECRET_ACCESS_KEY=your_secret_access_key_here
FROM_EMAIL=noreply@yourcompany.com
PORT=3000
FRONTEND_URL=http://localhost:5173
COMPANY_NAME=회사명
```

### 2. 프론트엔드 설정

```bash
# 프로젝트 루트로 이동
cd ..

# 환경 변수 설정 (선택사항)
cp .env.example .env
# .env 파일에 백엔드 API URL 설정 (기본값: http://localhost:3000)
```

### 3. AWS SES 설정

자세한 설정 방법은 `AWS_SES_SETUP_GUIDE.md` 파일을 참고하세요.

**빠른 설정 요약:**
1. AWS 콘솔에서 SES 서비스 접속
2. 이메일 주소 또는 도메인 인증
3. IAM 사용자 생성 및 SES 권한 부여
4. 액세스 키를 `.env` 파일에 입력

### 4. 서버 실행

**터미널 1 - 백엔드 서버:**
```bash
cd server
npm start
# 또는 개발 모드: npm run dev
```

**터미널 2 - 프론트엔드:**
```bash
npm run dev
```

### 5. 테스트

1. 브라우저에서 `http://localhost:5173/membership` 접속
2. 멤버십 결제 폼 작성
3. 결제하기 버튼 클릭
4. 고객 이메일로 확인 이메일 수신 확인

## 프로젝트 구조

```
/workspace
├── server/                    # 백엔드 서버
│   ├── server.js             # Express 서버 메인 파일
│   ├── services/
│   │   └── emailService.js   # AWS SES 이메일 전송 서비스
│   ├── package.json
│   └── .env.example
├── src/                       # 프론트엔드
│   ├── pages/
│   │   └── Membership.jsx    # 멤버십 결제 페이지
│   ├── services/
│   │   └── emailApi.js       # 이메일 API 클라이언트
│   └── App.jsx
├── AWS_SES_SETUP_GUIDE.md    # AWS SES 상세 설정 가이드
└── README_EMAIL_SETUP.md     # 이 파일
```

## API 엔드포인트

### POST `/api/send-membership-email`

멤버십 결제 완료 이메일 전송

**요청 본문:**
```json
{
  "customerEmail": "customer@example.com",
  "customerName": "홍길동",
  "membershipType": "프리미엄",
  "paymentAmount": "19,900원",
  "paymentDate": "2024-01-15T10:30:00Z"
}
```

**응답:**
```json
{
  "success": true,
  "message": "이메일이 성공적으로 전송되었습니다",
  "messageId": "0100018a-fb4c-4c98-9f21-154b5c8a9c00-000000"
}
```

## 실제 결제 시스템 통합

현재 구현은 예시입니다. 실제 결제 시스템(예: 아임포트, 토스페이먼츠, 스트라이프 등)과 통합하려면:

1. 결제 API 연동
2. 결제 성공 콜백에서 `sendMembershipPaymentEmail` 호출
3. 결제 실패 시 에러 처리

예시:
```javascript
// 결제 API 호출
const paymentResult = await processPayment(paymentData);

if (paymentResult.success) {
  // 결제 성공 시 이메일 전송
  await sendMembershipPaymentEmail({
    customerEmail: paymentData.email,
    customerName: paymentData.name,
    membershipType: paymentData.membershipType,
    paymentAmount: paymentResult.amount,
  });
}
```

## 보안 주의사항

1. **환경 변수 보호**: `.env` 파일을 절대 Git에 커밋하지 마세요
2. **AWS 자격 증명**: 프로덕션에서는 AWS IAM 역할 사용 권장
3. **API 보안**: 프로덕션에서는 인증/인가 미들웨어 추가 필요
4. **CORS 설정**: 실제 도메인으로 CORS 설정 업데이트

## 문제 해결

### 이메일이 전송되지 않는 경우
1. AWS SES 샌드박스 모드 확인 (인증된 이메일로만 전송 가능)
2. AWS 자격 증명 확인
3. 발신 이메일 주소가 SES에서 인증되었는지 확인
4. 서버 로그 확인

### CORS 오류
- `server/server.js`의 `FRONTEND_URL` 환경 변수 확인
- 프론트엔드 URL과 일치하는지 확인

## 추가 개선 사항

- [ ] 이메일 템플릿 커스터마이징
- [ ] 다국어 지원
- [ ] 이메일 전송 로그 저장
- [ ] 재시도 로직 추가
- [ ] 이메일 전송 큐 시스템 (대량 전송용)
