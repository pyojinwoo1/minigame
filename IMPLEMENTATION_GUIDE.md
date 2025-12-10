# 멤버십 결제 이메일 자동 발송 구현 가이드

## 📌 전체 개요

이 프로젝트는 멤버십 결제 후 고객에게 자동으로 확인 이메일을 발송하는 시스템입니다.

### 시스템 구조
```
[프론트엔드 (React)] 
    ↓ 결제 완료
[백엔드 서버 (Node.js + Express)]
    ↓ 이메일 발송 요청
[AWS SES (Simple Email Service)]
    ↓ 이메일 전송
[고객 이메일]
```

---

## 🚀 빠른 시작 가이드

### 1단계: AWS SES 설정 (필수)

#### 1-1. AWS 계정 로그인
1. [AWS Console](https://console.aws.amazon.com/) 접속
2. 검색창에 "SES" 입력
3. "Simple Email Service" 선택

#### 1-2. 발신자 이메일 인증
1. 왼쪽 메뉴 → "Verified identities" 클릭
2. "Create identity" 버튼 클릭
3. "Email address" 선택
4. 회사 이메일 입력 (예: support@yourcompany.com)
5. "Create identity" 클릭
6. **중요**: 해당 이메일로 온 인증 링크 클릭하여 인증 완료

#### 1-3. IAM 사용자 및 Access Key 생성
1. AWS Console → "IAM" 서비스 검색
2. 왼쪽 메뉴 → "Users" → "Add users" 클릭
3. 사용자 이름: `ses-email-sender` 입력
4. "Next" 클릭
5. "Attach policies directly" 선택
6. 검색창에 "SES" 입력 → `AmazonSESFullAccess` 체크
7. "Next" → "Create user" 클릭
8. 생성된 사용자 클릭 → "Security credentials" 탭
9. "Create access key" 클릭
10. "Application running outside AWS" 선택 → "Next"
11. **중요**: Access Key ID와 Secret Access Key를 안전하게 저장
    ```
    Access Key ID: AKIA...
    Secret Access Key: ....
    ```
    ⚠️ **주의**: Secret Key는 이 화면에서만 표시됩니다! 반드시 저장하세요.

#### 1-4. Sandbox 모드 해제 (프로덕션 배포 시)
- 테스트 단계에서는 건너뛰어도 됩니다 (인증된 이메일로만 테스트)
- 실제 고객에게 발송하려면:
  1. SES 콘솔 → "Account dashboard"
  2. "Request production access" 클릭
  3. 사용 목적 설명 (멤버십 결제 확인 이메일)
  4. 승인까지 보통 24시간 소요

---

### 2단계: 백엔드 서버 설정

#### 2-1. 백엔드 폴더로 이동
```bash
cd backend
```

#### 2-2. 의존성 설치
```bash
npm install
```

#### 2-3. 환경 변수 설정
```bash
# .env.example을 복사하여 .env 파일 생성
cp .env.example .env
```

#### 2-4. .env 파일 수정
`.env` 파일을 열어서 다음 정보를 입력하세요:

```env
# AWS SES 설정 (1단계에서 얻은 정보)
AWS_REGION=ap-northeast-2
AWS_ACCESS_KEY_ID=AKIA...          # 1-3에서 저장한 Access Key ID
AWS_SECRET_ACCESS_KEY=...          # 1-3에서 저장한 Secret Access Key

# 발신자 이메일 (1-2에서 인증한 이메일)
SENDER_EMAIL=support@yourcompany.com

# 회사 정보
COMPANY_NAME=회사명
WEBSITE_URL=https://yourwebsite.com

# 서버 설정
PORT=3000
NODE_ENV=development
```

#### 2-5. 이메일 발송 테스트
```bash
# test-email.js 파일 열기
# customerEmail을 실제 이메일 주소로 변경 (Sandbox 모드에서는 인증된 이메일만 가능)

# 테스트 실행
npm run test
```

성공하면 다음과 같은 메시지가 표시됩니다:
```
✅ 테스트 성공!
Message ID: 01000192...
```

#### 2-6. 백엔드 서버 실행
```bash
# 개발 모드 (자동 재시작)
npm run dev
```

서버가 정상적으로 시작되면:
```
🚀 ================================
   서버가 포트 3000에서 실행 중
   ================================

📧 AWS SES 설정:
   Region: ap-northeast-2
   Sender: support@yourcompany.com

🌐 엔드포인트:
   Health Check: http://localhost:3000/health
   Email API: http://localhost:3000/api/membership/payment-complete
```

---

### 3단계: 프론트엔드 확인

#### 3-1. 프론트엔드 실행
새 터미널 창을 열어서:

```bash
# 프로젝트 루트로 이동
cd /workspace

# 개발 서버 실행
npm run dev
```

#### 3-2. 브라우저에서 확인
1. 브라우저에서 `http://localhost:5173` 접속
2. "✨ 멤버십 가입하기" 버튼 클릭
3. 멤버십 플랜 선택
4. 이름과 이메일 입력
5. "결제하기" 버튼 클릭

#### 3-3. 테스트 결과 확인
- 브라우저: 결제 완료 알림창 표시
- 백엔드 콘솔: 이메일 발송 로그 표시
- 이메일: 입력한 이메일 주소로 확인 메일 수신

---

## 📁 프로젝트 구조

```
/workspace/
├── backend/                        # 백엔드 서버
│   ├── services/
│   │   └── emailService.js        # AWS SES 이메일 발송 로직
│   ├── server.js                  # Express 서버
│   ├── test-email.js              # 이메일 테스트 스크립트
│   ├── package.json
│   ├── .env.example               # 환경 변수 템플릿
│   ├── .env                       # 실제 환경 변수 (Git 제외)
│   └── README.md                  # 백엔드 문서
│
├── src/                           # 프론트엔드 (React)
│   ├── pages/
│   │   ├── Home.jsx              # 홈 페이지
│   │   ├── Membership.jsx        # 멤버십 결제 페이지 (새로 추가)
│   │   ├── Smite.jsx
│   │   └── Zhonya.jsx
│   └── App.jsx                   # 라우팅 설정
│
├── AWS_EMAIL_GUIDE.md            # AWS SES 상세 가이드
├── IMPLEMENTATION_GUIDE.md       # 이 파일
└── package.json
```

---

## 🔧 실제 결제 시스템 연동

현재 데모는 시뮬레이션이므로, 실제 결제를 연동하려면:

### 토스페이먼츠 연동 예시

```javascript
// Membership.jsx에서

import { loadTossPayments } from '@tosspayments/payment-sdk';

const handlePayment = async () => {
  // 1. 토스페이먼츠 초기화
  const tossPayments = await loadTossPayments('test_ck_...');

  // 2. 결제 요청
  await tossPayments.requestPayment('카드', {
    amount: parseInt(plan.price.replace(',', '')),
    orderId: `ORD-${Date.now()}`,
    orderName: `${plan.name} 멤버십`,
    customerName: customerInfo.name,
    customerEmail: customerInfo.email,
    successUrl: `${window.location.origin}/payment-success`,
    failUrl: `${window.location.origin}/payment-fail`,
  });
};

// 3. 결제 성공 페이지에서 이메일 발송
// /payment-success 페이지
const PaymentSuccess = () => {
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const orderId = searchParams.get('orderId');
    const amount = searchParams.get('amount');
    
    // 백엔드에 이메일 발송 요청
    sendPaymentEmail({
      email: customerInfo.email,
      name: customerInfo.name,
      membershipType: plan.name,
      amount: amount,
      orderId: orderId,
    });
  }, []);
};
```

---

## 🐛 문제 해결

### 문제 1: 이메일이 발송되지 않음

**증상**: API 호출은 성공하는데 이메일이 오지 않음

**해결 방법**:
1. AWS SES 콘솔에서 발신자 이메일이 "Verified" 상태인지 확인
2. Sandbox 모드인 경우, 수신자 이메일도 인증되어야 함
3. AWS Region이 올바른지 확인 (`.env`의 `AWS_REGION`)
4. 스팸 메일함 확인

### 문제 2: AWS 인증 오류

**증상**: `CredentialsProviderError` 또는 `AccessDenied` 오류

**해결 방법**:
1. `.env` 파일의 Access Key가 올바른지 확인
2. IAM 사용자에게 `AmazonSESFullAccess` 권한이 있는지 확인
3. Access Key가 비활성화되지 않았는지 확인

### 문제 3: CORS 오류

**증상**: 프론트엔드에서 API 호출 시 CORS 오류

**해결 방법**:
`backend/server.js`에서 CORS 설정 확인:

```javascript
const corsOptions = {
  origin: ['http://localhost:5173'], // 프론트엔드 주소 추가
  credentials: true,
};
```

### 문제 4: 백엔드 서버 연결 안됨

**증상**: `fetch failed` 또는 `Network error`

**해결 방법**:
1. 백엔드 서버가 실행 중인지 확인 (`npm run dev`)
2. 포트가 3000번인지 확인
3. 방화벽 설정 확인

---

## 🔒 보안 체크리스트

✅ `.env` 파일이 `.gitignore`에 포함되어 있는지 확인
✅ AWS Access Key를 절대 Git에 커밋하지 않기
✅ 프로덕션 환경에서는 HTTPS 사용
✅ API 키 인증 활성화 (`.env`에 `BACKEND_API_KEY` 설정)
✅ Rate Limiting 설정 (이미 포함됨)
✅ 입력 값 검증 (이미 포함됨)

---

## 📈 다음 단계

### 추가 기능 구현
- [ ] 멤버십 갱신 알림 이메일
- [ ] 결제 실패 알림 이메일
- [ ] 멤버십 해지 확인 이메일
- [ ] 이메일 템플릿 여러 개 관리

### 프로덕션 배포
1. AWS EC2 또는 Lambda에 백엔드 배포
2. Vercel/Netlify에 프론트엔드 배포
3. 도메인 연결
4. HTTPS 인증서 설정
5. 환경 변수 설정

### 모니터링
- AWS CloudWatch로 로그 수집
- 이메일 발송 성공률 추적
- 에러 알림 설정

---

## 💡 참고 자료

- [AWS SES 공식 문서](https://docs.aws.amazon.com/ses/)
- [토스페이먼츠 API 문서](https://docs.tosspayments.com/)
- [카카오페이 API 문서](https://developers.kakaopay.com/)

---

## 📞 지원

문제가 발생하면:
1. `backend/README.md` - 백엔드 상세 문서
2. `AWS_EMAIL_GUIDE.md` - AWS SES 상세 가이드
3. AWS SES 콘솔의 에러 로그 확인
4. 백엔드 콘솔의 로그 확인

---

**축하합니다! 🎉**

이제 멤버십 결제 후 고객에게 자동으로 이메일을 발송하는 시스템이 완성되었습니다!
