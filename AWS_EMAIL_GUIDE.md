# AWS SES를 활용한 멤버십 결제 이메일 자동 발송 구현 가이드

## 📋 목차
1. [시스템 아키텍처](#시스템-아키텍처)
2. [AWS SES 설정](#aws-ses-설정)
3. [백엔드 서버 구현](#백엔드-서버-구현)
4. [프론트엔드 연동](#프론트엔드-연동)
5. [보안 고려사항](#보안-고려사항)

---

## 🏗️ 시스템 아키텍처

```
[고객] → [프론트엔드] → [결제 진행]
                ↓
         [백엔드 API 호출]
                ↓
         [결제 확인 후]
                ↓
         [AWS SES로 이메일 발송]
                ↓
         [고객 이메일로 수신]
```

---

## ⚙️ AWS SES 설정

### Step 1: AWS 콘솔에서 SES 설정

1. **AWS 콘솔 접속**
   - [AWS Console](https://console.aws.amazon.com/) 로그인
   - "SES" 검색 후 "Simple Email Service" 선택

2. **이메일 주소 인증 (Verify Email Address)**
   - 왼쪽 메뉴: "Verified identities" 클릭
   - "Create identity" 버튼 클릭
   - "Email address" 선택
   - 회사 이메일 주소 입력 (예: support@yourcompany.com)
   - 해당 이메일로 온 인증 링크 클릭

3. **샌드박스 모드 해제 (중요!)**
   - 처음에는 SES가 "Sandbox" 모드로 시작됨
   - Sandbox 모드에서는 인증된 이메일로만 발송 가능
   - **프로덕션에서 사용하려면 반드시 해제 필요**
   - AWS Support에 "Production Access" 요청
   - 신청 방법:
     - SES 콘솔 → "Account dashboard" → "Request production access"
     - Use case 설명 (멤버십 결제 확인 이메일 발송)
     - 승인까지 보통 24시간 소요

4. **IAM 사용자 생성 및 권한 부여**
   - IAM 콘솔로 이동
   - "Users" → "Add user"
   - 사용자 이름: `ses-email-sender`
   - "Attach policies directly" → `AmazonSESFullAccess` 선택
   - Access Key 생성 및 저장 (절대 공유 금지!)
     - Access Key ID: `AKIA...`
     - Secret Access Key: `...` (한 번만 표시됨)

---

## 💻 백엔드 서버 구현

### 백엔드 기술 스택 선택
- **Node.js + Express** (추천)
- Python + Flask/FastAPI
- Java + Spring Boot

### Node.js + Express 예시 구현

#### 1. 백엔드 프로젝트 초기화

```bash
# 새 디렉토리 생성
mkdir membership-backend
cd membership-backend

# package.json 생성
npm init -y

# 필요한 패키지 설치
npm install express @aws-sdk/client-ses dotenv cors
npm install --save-dev nodemon
```

#### 2. 환경 변수 설정 (.env)

```env
# AWS 인증 정보
AWS_REGION=ap-northeast-2
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key

# 발신자 이메일 (AWS SES에서 인증한 이메일)
SENDER_EMAIL=support@yourcompany.com

# 서버 설정
PORT=3000
```

**⚠️ 중요: .env 파일은 절대 Git에 커밋하지 마세요!**

#### 3. 이메일 전송 서비스 구현 (emailService.js)

```javascript
// services/emailService.js
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

// AWS SES 클라이언트 초기화
const sesClient = new SESClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

/**
 * 멤버십 결제 확인 이메일 발송
 * @param {Object} membershipData - 멤버십 정보
 * @param {string} membershipData.customerEmail - 고객 이메일
 * @param {string} membershipData.customerName - 고객 이름
 * @param {string} membershipData.membershipType - 멤버십 타입 (예: Premium, Basic)
 * @param {string} membershipData.paymentAmount - 결제 금액
 * @param {string} membershipData.paymentDate - 결제 날짜
 * @param {string} membershipData.orderId - 주문 번호
 */
export async function sendMembershipEmail(membershipData) {
  const {
    customerEmail,
    customerName,
    membershipType,
    paymentAmount,
    paymentDate,
    orderId,
  } = membershipData;

  // 이메일 HTML 템플릿
  const htmlBody = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; }
          .content { background-color: #f9f9f9; padding: 30px; border-radius: 5px; margin-top: 20px; }
          .info-box { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #4F46E5; }
          .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
          .button { background-color: #4F46E5; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>멤버십 결제 완료</h1>
          </div>
          
          <div class="content">
            <p><strong>${customerName}</strong>님, 안녕하세요!</p>
            <p>멤버십 결제가 성공적으로 완료되었습니다. 감사합니다!</p>
            
            <div class="info-box">
              <h3>📋 결제 정보</h3>
              <p><strong>주문 번호:</strong> ${orderId}</p>
              <p><strong>멤버십 타입:</strong> ${membershipType}</p>
              <p><strong>결제 금액:</strong> ${paymentAmount}원</p>
              <p><strong>결제 일시:</strong> ${paymentDate}</p>
            </div>
            
            <p>이제 프리미엄 기능을 모두 이용하실 수 있습니다!</p>
            
            <a href="https://yourwebsite.com/mypage" class="button">마이페이지로 이동</a>
          </div>
          
          <div class="footer">
            <p>본 이메일은 발신 전용입니다. 문의사항은 고객센터를 이용해주세요.</p>
            <p>© 2025 Your Company. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  // 텍스트 버전 (HTML을 지원하지 않는 이메일 클라이언트용)
  const textBody = `
    ${customerName}님, 안녕하세요!
    
    멤버십 결제가 성공적으로 완료되었습니다.
    
    [결제 정보]
    - 주문 번호: ${orderId}
    - 멤버십 타입: ${membershipType}
    - 결제 금액: ${paymentAmount}원
    - 결제 일시: ${paymentDate}
    
    감사합니다.
  `;

  // AWS SES 이메일 발송 파라미터
  const params = {
    Source: process.env.SENDER_EMAIL, // 발신자 (인증된 이메일)
    Destination: {
      ToAddresses: [customerEmail], // 수신자
    },
    Message: {
      Subject: {
        Data: `[회사명] ${membershipType} 멤버십 결제가 완료되었습니다`,
        Charset: 'UTF-8',
      },
      Body: {
        Html: {
          Data: htmlBody,
          Charset: 'UTF-8',
        },
        Text: {
          Data: textBody,
          Charset: 'UTF-8',
        },
      },
    },
  };

  try {
    const command = new SendEmailCommand(params);
    const response = await sesClient.send(command);
    
    console.log('✅ 이메일 발송 성공:', response.MessageId);
    return {
      success: true,
      messageId: response.MessageId,
    };
  } catch (error) {
    console.error('❌ 이메일 발송 실패:', error);
    throw new Error(`이메일 발송 중 오류 발생: ${error.message}`);
  }
}
```

#### 4. Express API 서버 구현 (server.js)

```javascript
// server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { sendMembershipEmail } from './services/emailService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 미들웨어
app.use(cors()); // CORS 허용
app.use(express.json()); // JSON 파싱

// 헬스 체크 엔드포인트
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

/**
 * 멤버십 결제 완료 후 이메일 발송 API
 * POST /api/membership/payment-complete
 */
app.post('/api/membership/payment-complete', async (req, res) => {
  try {
    // 프론트엔드에서 받은 데이터
    const {
      customerEmail,
      customerName,
      membershipType,
      paymentAmount,
      orderId,
    } = req.body;

    // 입력 검증
    if (!customerEmail || !customerName || !membershipType || !paymentAmount || !orderId) {
      return res.status(400).json({
        success: false,
        message: '필수 정보가 누락되었습니다.',
      });
    }

    // 이메일 형식 검증
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(customerEmail)) {
      return res.status(400).json({
        success: false,
        message: '유효하지 않은 이메일 형식입니다.',
      });
    }

    // 이메일 발송
    const emailResult = await sendMembershipEmail({
      customerEmail,
      customerName,
      membershipType,
      paymentAmount,
      paymentDate: new Date().toLocaleString('ko-KR'),
      orderId,
    });

    // 성공 응답
    res.status(200).json({
      success: true,
      message: '멤버십 결제가 완료되었고 이메일이 발송되었습니다.',
      messageId: emailResult.messageId,
    });

  } catch (error) {
    console.error('결제 완료 처리 중 오류:', error);
    res.status(500).json({
      success: false,
      message: '이메일 발송 중 오류가 발생했습니다.',
      error: error.message,
    });
  }
});

// 서버 시작
app.listen(PORT, () => {
  console.log(`🚀 서버가 포트 ${PORT}에서 실행 중입니다.`);
  console.log(`📧 AWS SES Region: ${process.env.AWS_REGION}`);
  console.log(`📨 발신자 이메일: ${process.env.SENDER_EMAIL}`);
});
```

#### 5. package.json 설정

```json
{
  "name": "membership-backend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "@aws-sdk/client-ses": "^3.x.x",
    "cors": "^2.8.5",
    "dotenv": "^16.x.x",
    "express": "^4.18.x"
  },
  "devDependencies": {
    "nodemon": "^3.x.x"
  }
}
```

---

## 🎨 프론트엔드 연동

### React 컴포넌트에서 API 호출 예시

```javascript
// 멤버십 결제 완료 후 호출하는 함수
async function handlePaymentSuccess(paymentData) {
  try {
    // 백엔드 API 호출
    const response = await fetch('http://localhost:3000/api/membership/payment-complete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customerEmail: paymentData.email,
        customerName: paymentData.name,
        membershipType: paymentData.membershipType, // 'Premium', 'Basic' 등
        paymentAmount: paymentData.amount,
        orderId: paymentData.orderId,
      }),
    });

    const result = await response.json();

    if (result.success) {
      console.log('✅ 결제 완료 및 이메일 발송 성공');
      alert('결제가 완료되었습니다! 확인 이메일을 보내드렸습니다.');
    } else {
      console.error('❌ 이메일 발송 실패:', result.message);
      alert('결제는 완료되었으나 이메일 발송에 실패했습니다.');
    }
  } catch (error) {
    console.error('API 호출 오류:', error);
    alert('서버 오류가 발생했습니다.');
  }
}

// 사용 예시
// 결제 완료 후 (예: 카카오페이, 토스페이먼츠 등의 결제 완료 콜백에서)
const paymentData = {
  email: 'customer@example.com',
  name: '홍길동',
  membershipType: 'Premium',
  amount: '29,900',
  orderId: 'ORD-20231210-12345',
};

handlePaymentSuccess(paymentData);
```

### 실제 결제 시스템과의 통합 예시

```javascript
// 예: 토스페이먼츠 결제 완료 후
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const orderId = searchParams.get('orderId');
    const amount = searchParams.get('amount');
    const paymentKey = searchParams.get('paymentKey');

    // 결제 검증 후 이메일 발송
    async function confirmPayment() {
      // 1. 먼저 결제 서비스에서 결제 확인
      const paymentVerified = await verifyPayment(orderId, paymentKey);
      
      if (paymentVerified) {
        // 2. 결제가 확인되면 이메일 발송 API 호출
        await handlePaymentSuccess({
          email: paymentVerified.customerEmail,
          name: paymentVerified.customerName,
          membershipType: paymentVerified.membershipType,
          amount: amount,
          orderId: orderId,
        });
      }
    }

    confirmPayment();
  }, [searchParams]);

  return (
    <div>
      <h1>결제가 완료되었습니다!</h1>
      <p>확인 이메일을 보내드렸습니다.</p>
    </div>
  );
}
```

---

## 🔒 보안 고려사항

### 1. API 키 보안
- ✅ `.env` 파일에 저장
- ✅ `.gitignore`에 `.env` 추가
- ✅ 절대 프론트엔드에 노출 금지
- ✅ AWS IAM 권한을 최소한으로 설정

### 2. API 엔드포인트 보안
```javascript
// API 키 또는 JWT 토큰 검증
app.post('/api/membership/payment-complete', verifyAuth, async (req, res) => {
  // verifyAuth 미들웨어로 인증 확인
});

// 간단한 API 키 검증 미들웨어 예시
function verifyAuth(req, res, next) {
  const apiKey = req.headers['x-api-key'];
  
  if (apiKey !== process.env.BACKEND_API_KEY) {
    return res.status(401).json({ message: '인증 실패' });
  }
  
  next();
}
```

### 3. Rate Limiting (요청 제한)
```javascript
import rateLimit from 'express-rate-limit';

const emailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15분
  max: 5, // 최대 5번
  message: '너무 많은 요청입니다. 잠시 후 다시 시도해주세요.',
});

app.post('/api/membership/payment-complete', emailLimiter, async (req, res) => {
  // ...
});
```

---

## 🚀 배포 및 운영

### 로컬 테스트
```bash
# 백엔드 서버 실행
cd membership-backend
npm run dev

# 다른 터미널에서 curl로 테스트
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

### 프로덕션 배포 옵션
1. **AWS EC2** - 직접 서버 관리
2. **AWS Lambda + API Gateway** - 서버리스 (추천!)
3. **Heroku, Railway, Render** - 간편한 PaaS

### AWS Lambda 서버리스 배포 (추가 옵션)
- 서버 관리 불필요
- 사용한 만큼만 비용 지불
- 자동 스케일링

---

## 📊 모니터링 및 로그

### AWS SES 대시보드
- 발송 성공/실패율 확인
- 바운스, 컴플레인 모니터링
- 일일 발송량 확인

### 추가 로깅
```javascript
// Winston 등의 로깅 라이브러리 사용
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'email-error.log', level: 'error' }),
    new winston.transports.File({ filename: 'email-combined.log' }),
  ],
});

// 사용
logger.info('이메일 발송 성공', { orderId, customerEmail });
```

---

## ❓ 자주 묻는 질문 (FAQ)

### Q1: AWS SES 비용은 얼마인가요?
- 매달 첫 62,000건: 무료
- 이후: 1,000건당 $0.10
- 매우 저렴합니다!

### Q2: 샌드박스 모드를 꼭 해제해야 하나요?
- 테스트 단계: 샌드박스 모드 사용 가능 (인증된 이메일로만 발송)
- 실제 고객에게 발송: 반드시 프로덕션 액세스 신청 필요

### Q3: 이메일이 스팸함으로 가는 경우는?
- SPF, DKIM 레코드 설정
- 발신자 평판 관리
- 고객이 구독한 이메일만 발송

### Q4: 다른 AWS 서비스 대안은?
- **AWS SES**: 트랜잭션 이메일 (결제 확인, 비밀번호 재설정 등) ✅ 추천
- **SendGrid**: 서드파티 서비스
- **Mailgun**: 서드파티 서비스

---

## 📚 다음 단계

1. ✅ AWS SES 계정 설정
2. ✅ 백엔드 서버 구축
3. ✅ 로컬 테스트
4. ✅ 프론트엔드 연동
5. ✅ 프로덕션 배포
6. 📈 모니터링 및 최적화

---

## 💡 추가 개선 사항

- [ ] 이메일 템플릿 여러 개 관리 (환영 이메일, 갱신 알림 등)
- [ ] 이메일 발송 실패 시 재시도 로직
- [ ] 고객별 이메일 발송 이력 DB 저장
- [ ] 이메일 내 개인화 (고객 이름, 추천 콘텐츠 등)
- [ ] 이메일 오픈율, 클릭률 추적

---

**이 가이드대로 따라하시면 AWS를 활용한 자동 이메일 발송 시스템을 구축하실 수 있습니다!** 🎉

궁금한 점이 있으시면 언제든 문의해주세요.
