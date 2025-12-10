# 멤버십 결제 시 이메일 자동 전송 기능 구현 가이드 (AWS 활용)

## 📋 목차
1. [시스템 아키텍처 개요](#1-시스템-아키텍처-개요)
2. [AWS SES 설정](#2-aws-ses-설정)
3. [백엔드 구현](#3-백엔드-구현)
4. [프론트엔드 구현](#4-프론트엔드-구현)
5. [보안 고려사항](#5-보안-고려사항)
6. [테스트 방법](#6-테스트-방법)

---

## 1. 시스템 아키텍처 개요

### 전체 흐름
```
사용자 결제 → 프론트엔드 → 백엔드 API → 결제 처리 → AWS SES 이메일 전송 → 고객 수신
```

### 추천 아키텍처 (2가지 옵션)

#### 옵션 A: Node.js/Express 서버 (추천)
- **장점**: 구현이 간단하고 직관적, 디버깅 용이
- **구조**: React → Express API → AWS SES
- **비용**: EC2 또는 호스팅 서비스 필요

#### 옵션 B: AWS Lambda + API Gateway (서버리스)
- **장점**: 서버 관리 불필요, 사용량 기반 과금
- **구조**: React → API Gateway → Lambda → SES
- **비용**: 호출량에 따라 과금 (소규모는 거의 무료)

**이 가이드는 옵션 A(Express 서버)를 기준으로 설명합니다.**

---

## 2. AWS SES 설정

### 2.1 AWS 계정 준비
1. AWS 계정 생성 (https://aws.amazon.com)
2. IAM 사용자 생성 및 SES 권한 부여

### 2.2 SES 샌드박스 모드 해제 (중요!)
기본적으로 SES는 샌드박스 모드로 시작되며, **인증된 이메일로만** 전송 가능합니다.

#### 샌드박스에서 벗어나기
1. AWS SES 콘솔 접속
2. 좌측 메뉴 → "Account dashboard"
3. "Request production access" 클릭
4. 신청서 작성:
   - **Use case**: Transactional emails
   - **Website URL**: 귀사 웹사이트
   - **Email content**: 멤버십 결제 확인 이메일 발송
   - **Expected sending volume**: 월 예상 발송량
   - **Bounce handling**: 이메일 반송 처리 방법 설명
5. 승인까지 **24-48시간** 소요

#### 샌드박스 모드에서 테스트하기 (승인 전)
- 발신자 이메일 인증: SES → "Verified identities" → "Create identity"
- 수신자 이메일도 인증 필요 (테스트용)

### 2.3 발신자 이메일 인증

#### 도메인 인증 (추천)
```
예: no-reply@yourcompany.com
```
1. SES → "Verified identities" → "Create identity"
2. "Domain" 선택
3. 도메인 입력 (예: yourcompany.com)
4. DKIM 활성화 체크
5. DNS 레코드 추가 (Route53 자동 또는 수동)

#### 단일 이메일 인증 (테스트용)
1. SES → "Verified identities" → "Create identity"
2. "Email address" 선택
3. 이메일 입력 후 인증 메일 확인

### 2.4 IAM 사용자 생성 및 액세스 키 발급

```bash
# AWS Console에서 진행
1. IAM → Users → Add user
2. User name: ses-email-sender
3. Access type: Programmatic access
4. Permissions: AmazonSESFullAccess 정책 연결
5. Access Key ID와 Secret Access Key 저장 (한 번만 표시됨!)
```

---

## 3. 백엔드 구현

### 3.1 프로젝트 구조 (Express 서버)

```
backend/
├── server.js           # 메인 서버
├── routes/
│   └── payment.js      # 결제 관련 라우트
├── services/
│   └── emailService.js # 이메일 전송 로직
├── config/
│   └── aws.js          # AWS 설정
├── templates/
│   └── membershipEmail.js # 이메일 템플릿
├── .env                # 환경 변수
└── package.json
```

### 3.2 필수 패키지 설치

```bash
# 백엔드 폴더 생성
mkdir backend
cd backend
npm init -y

# 필수 패키지 설치
npm install express cors dotenv @aws-sdk/client-ses
npm install nodemon --save-dev
```

### 3.3 환경 변수 설정 (.env)

```env
# 서버 설정
PORT=5000
NODE_ENV=development

# AWS 설정
AWS_REGION=ap-northeast-2  # 서울 리전 (또는 us-east-1)
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here

# 이메일 설정
SENDER_EMAIL=no-reply@yourcompany.com
COMPANY_NAME=우리회사
COMPANY_WEBSITE=https://yourcompany.com

# 프론트엔드 URL (CORS)
FRONTEND_URL=http://localhost:5173
```

⚠️ **보안 주의**: `.env` 파일은 절대 Git에 커밋하지 마세요!

### 3.4 AWS SES 설정 파일

**config/aws.js**
```javascript
import { SESClient } from '@aws-sdk/client-ses';

const sesClient = new SESClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

export default sesClient;
```

### 3.5 이메일 템플릿

**templates/membershipEmail.js**
```javascript
export const getMembershipEmailTemplate = (customerData) => {
  const { name, email, membershipType, startDate, endDate, price, orderId } = customerData;

  return {
    subject: `🎉 ${membershipType} 멤버십 결제가 완료되었습니다`,
    
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: 'Malgun Gothic', sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                    color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .info-box { background: white; padding: 20px; margin: 20px 0; border-radius: 5px; 
                      border-left: 4px solid #667eea; }
          .button { display: inline-block; padding: 12px 30px; background: #667eea; 
                    color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #999; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>결제 완료 안내</h1>
            <p>멤버십이 성공적으로 활성화되었습니다!</p>
          </div>
          
          <div class="content">
            <p>안녕하세요, <strong>${name}</strong>님!</p>
            <p>${process.env.COMPANY_NAME} 멤버십을 이용해 주셔서 감사합니다.</p>
            
            <div class="info-box">
              <h3>📋 결제 정보</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0;"><strong>주문 번호:</strong></td>
                  <td style="padding: 8px 0;">${orderId}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>멤버십 유형:</strong></td>
                  <td style="padding: 8px 0;">${membershipType}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>결제 금액:</strong></td>
                  <td style="padding: 8px 0;">${price.toLocaleString()}원</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>시작일:</strong></td>
                  <td style="padding: 8px 0;">${startDate}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>만료일:</strong></td>
                  <td style="padding: 8px 0;">${endDate}</td>
                </tr>
              </table>
            </div>
            
            <div class="info-box">
              <h3>✨ 멤버십 혜택</h3>
              <ul>
                <li>모든 미니게임 무제한 이용</li>
                <li>프리미엄 스킨 무료 제공</li>
                <li>광고 없는 게임 환경</li>
                <li>우선 고객 지원</li>
              </ul>
            </div>
            
            <div style="text-align: center;">
              <a href="${process.env.COMPANY_WEBSITE}" class="button">
                지금 바로 시작하기
              </a>
            </div>
            
            <p style="margin-top: 30px; font-size: 14px; color: #666;">
              문의사항이 있으시면 언제든지 고객센터로 연락주세요.<br>
              이메일: support@yourcompany.com<br>
              전화: 1588-0000
            </p>
          </div>
          
          <div class="footer">
            <p>${process.env.COMPANY_NAME} | ${process.env.COMPANY_WEBSITE}</p>
            <p>이 이메일은 발신 전용입니다. 회신하지 말아주세요.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    
    text: `
안녕하세요, ${name}님!

${process.env.COMPANY_NAME} 멤버십 결제가 완료되었습니다.

[결제 정보]
주문 번호: ${orderId}
멤버십 유형: ${membershipType}
결제 금액: ${price.toLocaleString()}원
시작일: ${startDate}
만료일: ${endDate}

지금 바로 ${process.env.COMPANY_WEBSITE}에서 혜택을 누려보세요!

문의: support@yourcompany.com
    `.trim()
  };
};
```

### 3.6 이메일 서비스

**services/emailService.js**
```javascript
import { SendEmailCommand } from '@aws-sdk/client-ses';
import sesClient from '../config/aws.js';
import { getMembershipEmailTemplate } from '../templates/membershipEmail.js';

export const sendMembershipEmail = async (customerData) => {
  try {
    const { email } = customerData;
    const { subject, html, text } = getMembershipEmailTemplate(customerData);

    const params = {
      Source: process.env.SENDER_EMAIL, // 발신자
      Destination: {
        ToAddresses: [email], // 수신자
      },
      Message: {
        Subject: {
          Data: subject,
          Charset: 'UTF-8',
        },
        Body: {
          Html: {
            Data: html,
            Charset: 'UTF-8',
          },
          Text: {
            Data: text,
            Charset: 'UTF-8',
          },
        },
      },
      // 선택사항: 회신 주소
      ReplyToAddresses: ['support@yourcompany.com'],
    };

    const command = new SendEmailCommand(params);
    const response = await sesClient.send(command);

    console.log('✅ 이메일 전송 성공:', response.MessageId);
    return {
      success: true,
      messageId: response.MessageId,
    };

  } catch (error) {
    console.error('❌ 이메일 전송 실패:', error);
    throw error;
  }
};
```

### 3.7 결제 라우트

**routes/payment.js**
```javascript
import express from 'express';
import { sendMembershipEmail } from '../services/emailService.js';

const router = express.Router();

// 멤버십 결제 완료 API
router.post('/membership/complete', async (req, res) => {
  try {
    const { 
      name, 
      email, 
      membershipType, 
      price,
      orderId,
      paymentMethod,
    } = req.body;

    // 1. 입력 검증
    if (!name || !email || !membershipType || !price) {
      return res.status(400).json({
        success: false,
        message: '필수 정보가 누락되었습니다.',
      });
    }

    // 이메일 형식 검증
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: '올바른 이메일 형식이 아닙니다.',
      });
    }

    // 2. 결제 정보 저장 (데이터베이스)
    // TODO: 실제로는 DB에 저장해야 합니다
    // await savePaymentToDatabase({ name, email, membershipType, price, orderId });

    // 3. 날짜 계산
    const startDate = new Date().toLocaleDateString('ko-KR');
    const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('ko-KR');

    // 4. 이메일 전송
    const emailData = {
      name,
      email,
      membershipType,
      price,
      orderId: orderId || `ORD-${Date.now()}`,
      startDate,
      endDate,
    };

    const emailResult = await sendMembershipEmail(emailData);

    // 5. 응답 반환
    res.status(200).json({
      success: true,
      message: '멤버십 결제가 완료되었습니다. 이메일을 확인해주세요.',
      data: {
        orderId: emailData.orderId,
        membershipType,
        startDate,
        endDate,
        emailSent: emailResult.success,
        messageId: emailResult.messageId,
      },
    });

  } catch (error) {
    console.error('결제 처리 오류:', error);
    
    // 이메일 전송 실패 시에도 결제는 성공으로 처리
    // (이메일은 나중에 재전송 가능)
    res.status(500).json({
      success: false,
      message: '결제 처리 중 오류가 발생했습니다.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

// 테스트용 엔드포인트
router.post('/test-email', async (req, res) => {
  try {
    const testData = {
      name: '홍길동',
      email: req.body.email || 'test@example.com',
      membershipType: '프리미엄 멤버십',
      price: 9900,
      orderId: `TEST-${Date.now()}`,
      startDate: new Date().toLocaleDateString('ko-KR'),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('ko-KR'),
    };

    const result = await sendMembershipEmail(testData);

    res.json({
      success: true,
      message: '테스트 이메일이 전송되었습니다.',
      messageId: result.messageId,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
```

### 3.8 메인 서버 파일

**server.js**
```javascript
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import paymentRoutes from './routes/payment.js';

// 환경 변수 로드
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// 미들웨어
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 로깅 미들웨어
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// 라우트
app.use('/api/payment', paymentRoutes);

// 헬스 체크
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// 404 핸들러
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'API 엔드포인트를 찾을 수 없습니다.' 
  });
});

// 에러 핸들러
app.use((err, req, res, next) => {
  console.error('서버 에러:', err);
  res.status(500).json({ 
    success: false, 
    message: '서버 오류가 발생했습니다.',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// 서버 시작
app.listen(PORT, () => {
  console.log(`
🚀 서버가 시작되었습니다!
📡 포트: ${PORT}
🌍 환경: ${process.env.NODE_ENV}
📧 발신자: ${process.env.SENDER_EMAIL}
🔗 프론트엔드: ${process.env.FRONTEND_URL}
  `);
});
```

### 3.9 package.json 스크립트 추가

**package.json**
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
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "@aws-sdk/client-ses": "^3.400.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

---

## 4. 프론트엔드 구현

### 4.1 멤버십 페이지 생성

**src/pages/Membership.jsx**
```javascript
import React, { useState } from 'react';

const Membership = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    membershipType: 'basic',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const membershipPlans = {
    basic: { name: '베이직', price: 4900, description: '기본 기능 이용' },
    premium: { name: '프리미엄', price: 9900, description: '모든 기능 + 프리미엄 혜택' },
    vip: { name: 'VIP', price: 19900, description: '최고급 서비스 + 전용 지원' },
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // 실제 결제 API 호출 (예: 토스페이먼츠, 아임포트 등)
      // const paymentResult = await processPayment(formData);
      
      // 결제 성공 후 백엔드에 이메일 전송 요청
      const response = await fetch('http://localhost:5000/api/payment/membership/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          membershipType: membershipPlans[formData.membershipType].name,
          price: membershipPlans[formData.membershipType].price,
          orderId: `ORD-${Date.now()}`, // 실제로는 결제 시스템에서 받아야 함
          paymentMethod: 'card',
        }),
      });

      const result = await response.json();

      if (result.success) {
        setMessage({
          type: 'success',
          text: '결제가 완료되었습니다! 이메일을 확인해주세요.',
        });
        setFormData({ name: '', email: '', membershipType: 'basic' });
      } else {
        setMessage({
          type: 'error',
          text: result.message || '결제 처리 중 오류가 발생했습니다.',
        });
      }
    } catch (error) {
      console.error('결제 오류:', error);
      setMessage({
        type: 'error',
        text: '서버와 통신 중 오류가 발생했습니다.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-white text-center mb-8">
          멤버십 선택
        </h1>

        {/* 멤버십 플랜 */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {Object.entries(membershipPlans).map(([key, plan]) => (
            <div
              key={key}
              className={`bg-gray-800 p-6 rounded-lg border-2 transition-all cursor-pointer ${
                formData.membershipType === key
                  ? 'border-blue-500 shadow-lg shadow-blue-500/50'
                  : 'border-gray-700 hover:border-gray-600'
              }`}
              onClick={() => setFormData({ ...formData, membershipType: key })}
            >
              <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
              <p className="text-3xl font-bold text-blue-400 mb-4">
                {plan.price.toLocaleString()}원
                <span className="text-sm text-gray-400">/월</span>
              </p>
              <p className="text-gray-300">{plan.description}</p>
            </div>
          ))}
        </div>

        {/* 결제 폼 */}
        <div className="bg-gray-800 p-8 rounded-lg">
          <h2 className="text-2xl font-bold text-white mb-6">결제 정보</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-white mb-2">이름</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="홍길동"
              />
            </div>

            <div>
              <label className="block text-white mb-2">이메일</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="example@email.com"
              />
              <p className="text-sm text-gray-400 mt-1">
                결제 완료 후 이 이메일로 영수증이 전송됩니다.
              </p>
            </div>

            <div className="bg-gray-700 p-4 rounded-lg">
              <div className="flex justify-between text-white mb-2">
                <span>선택한 플랜:</span>
                <span className="font-bold">
                  {membershipPlans[formData.membershipType].name}
                </span>
              </div>
              <div className="flex justify-between text-white text-xl font-bold">
                <span>결제 금액:</span>
                <span className="text-blue-400">
                  {membershipPlans[formData.membershipType].price.toLocaleString()}원
                </span>
              </div>
            </div>

            {message.text && (
              <div
                className={`p-4 rounded-lg ${
                  message.type === 'success'
                    ? 'bg-green-500/20 text-green-400 border border-green-500'
                    : 'bg-red-500/20 text-red-400 border border-red-500'
                }`}
              >
                {message.text}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '처리 중...' : '결제하기'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Membership;
```

### 4.2 라우트 추가

**src/App.jsx**
```javascript
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Zhonya from "./pages/Zhonya.jsx";
import Smite from "./pages/Smite.jsx";
import Membership from "./pages/Membership.jsx"; // 추가

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/zhonya" element={<Zhonya />} />
        <Route path="/smite" element={<Smite />} />
        <Route path="/membership" element={<Membership />} /> {/* 추가 */}
      </Routes>
    </Router>
  );
}

export default App;
```

### 4.3 홈페이지에 멤버십 링크 추가

**src/pages/Home.jsx**
```javascript
import React from "react";
import { Link } from "react-router-dom";

const Home = () => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white">
    <h1 className="text-4xl mb-6 font-bold">LOL 타이밍 미니게임</h1>
    <div className="space-x-4 mb-4">
      <Link to="/smite">
        <button className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded shadow">
          강타 타이밍 맞추기
        </button>
      </Link>
      <Link to="/zhonya">
        <button className="bg-yellow-500 hover:bg-yellow-600 px-6 py-3 rounded shadow">
          존야 타이밍 맞추기
        </button>
      </Link>
    </div>
    {/* 멤버십 버튼 추가 */}
    <Link to="/membership">
      <button className="bg-purple-600 hover:bg-purple-700 px-8 py-4 rounded shadow text-lg font-bold">
        ⭐ 멤버십 가입하기
      </button>
    </Link>
  </div>
);

export default Home;
```

---

## 5. 보안 고려사항

### 5.1 환경 변수 관리

```bash
# .gitignore에 추가
echo ".env" >> .gitignore
echo "backend/.env" >> .gitignore
```

### 5.2 AWS 액세스 키 보안
- ✅ IAM 사용자에 최소 권한만 부여 (SES만)
- ✅ 액세스 키는 절대 코드에 하드코딩하지 않기
- ✅ 정기적으로 액세스 키 로테이션
- ✅ 프로덕션 환경에서는 IAM 역할 사용 (EC2, Lambda)

### 5.3 이메일 스푸핑 방지
- SPF 레코드 설정
- DKIM 활성화 (SES에서 자동 설정 가능)
- DMARC 정책 설정

### 5.4 Rate Limiting
이메일 폭탄 방지를 위해 요청 제한:

```bash
npm install express-rate-limit
```

```javascript
// server.js에 추가
import rateLimit from 'express-rate-limit';

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15분
  max: 5, // 최대 5회
  message: '너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요.',
});

app.use('/api/payment', paymentLimiter, paymentRoutes);
```

### 5.5 입력 검증
- 이메일 형식 검증 (프론트 + 백엔드 둘 다)
- XSS 공격 방지 (HTML 이스케이핑)
- SQL Injection 방지 (ORM 사용 권장)

---

## 6. 테스트 방법

### 6.1 백엔드 테스트

```bash
# 1. 백엔드 서버 실행
cd backend
npm run dev

# 2. 다른 터미널에서 테스트 요청
curl -X POST http://localhost:5000/api/payment/test-email \
  -H "Content-Type: application/json" \
  -d '{"email":"your-verified-email@example.com"}'
```

### 6.2 프론트엔드 테스트

```bash
# 1. 프론트엔드 실행
cd /workspace
npm run dev

# 2. 브라우저에서 http://localhost:5173/membership 접속
# 3. 폼 작성 후 결제 테스트
```

### 6.3 AWS SES 샌드박스 모드 테스트

샌드박스 모드에서는:
1. 발신자 이메일 인증 필요
2. 수신자 이메일도 인증 필요
3. "Verified identities"에서 테스트용 이메일들을 사전 인증

### 6.4 프로덕션 테스트 체크리스트

- [ ] SES 프로덕션 액세스 승인 완료
- [ ] 도메인 DKIM 인증 완료
- [ ] 실제 고객 이메일로 테스트
- [ ] 이메일 반송률 모니터링 (5% 이하 유지)
- [ ] 스팸 신고율 모니터링 (0.1% 이하 유지)

---

## 7. 배포 가이드

### 7.1 백엔드 배포 옵션

#### 옵션 A: Heroku (간단)
```bash
# Heroku CLI 설치 후
heroku create your-app-name
heroku config:set AWS_ACCESS_KEY_ID=xxx
heroku config:set AWS_SECRET_ACCESS_KEY=xxx
heroku config:set AWS_REGION=ap-northeast-2
# ... 기타 환경 변수
git push heroku main
```

#### 옵션 B: AWS EC2
1. EC2 인스턴스 생성 (t2.micro - 프리티어)
2. Node.js 설치
3. PM2로 프로세스 관리
4. Nginx 리버스 프록시 설정

#### 옵션 C: AWS Lambda (서버리스)
- API Gateway + Lambda 함수로 변환
- 서버 관리 불필요
- 비용 효율적

### 7.2 프론트엔드 배포
```bash
# 빌드
npm run build

# Vercel, Netlify, GitHub Pages 등에 배포
```

---

## 8. 비용 예상

### AWS SES 비용
- **발송**: $0.10 per 1,000 emails
- **수신**: $0 (발송만 사용)
- **월 1,000건**: 약 $0.10 (약 130원)
- **월 10,000건**: 약 $1 (약 1,300원)

### 기타 비용
- **EC2 (t2.micro)**: 프리티어 1년 무료, 이후 월 $8
- **Lambda**: 월 100만 요청 무료
- **API Gateway**: 월 100만 요청 무료

**소규모 서비스라면 거의 무료로 운영 가능!**

---

## 9. 트러블슈팅

### 문제 1: 이메일이 전송되지 않음
- SES 샌드박스 모드 확인
- 발신자/수신자 이메일 인증 확인
- AWS CloudWatch 로그 확인
- IAM 권한 확인

### 문제 2: 이메일이 스팸함에 도착
- SPF, DKIM, DMARC 설정 확인
- 발신자 평판 구축 (점진적으로 발송량 증가)
- "구독 취소" 링크 추가

### 문제 3: 높은 반송률
- 이메일 주소 유효성 검증 강화
- 더블 옵트인 고려
- 반송된 이메일 자동 제거

---

## 10. 다음 단계 (선택사항)

### 추가 기능 아이디어
1. **이메일 큐 시스템**: AWS SQS로 대량 발송 처리
2. **이메일 템플릿 관리**: SES 템플릿 기능 활용
3. **이메일 추적**: 오픈률, 클릭률 분석
4. **자동 재시도**: 실패 시 재전송 로직
5. **다국어 지원**: 언어별 이메일 템플릿

---

## 📞 도움이 필요하면

- AWS SES 공식 문서: https://docs.aws.amazon.com/ses/
- AWS Support 티켓 열기
- 스택오버플로우: aws-ses 태그

---

**작성일**: 2025-12-10
**버전**: 1.0
