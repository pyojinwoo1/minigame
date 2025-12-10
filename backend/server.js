// server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import { sendMembershipEmail } from './services/emailService.js';

// 환경 변수 로드
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// CORS 설정 (프론트엔드 도메인에 맞게 수정 필요)
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourwebsite.com'] // 실제 도메인으로 변경
    : ['http://localhost:5173', 'http://localhost:3000'], // 로컬 개발용
  credentials: true,
};

// 미들웨어
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate Limiting - 이메일 발송 남용 방지
const emailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15분
  max: 10, // IP당 최대 10번
  message: {
    success: false,
    message: '너무 많은 요청입니다. 잠시 후 다시 시도해주세요.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// API 키 검증 미들웨어 (선택사항)
function verifyApiKey(req, res, next) {
  // API 키가 설정되지 않은 경우 검증 생략
  if (!process.env.BACKEND_API_KEY) {
    return next();
  }

  const apiKey = req.headers['x-api-key'];
  
  if (!apiKey || apiKey !== process.env.BACKEND_API_KEY) {
    return res.status(401).json({
      success: false,
      message: '인증에 실패했습니다.',
    });
  }
  
  next();
}

// 요청 로깅 미들웨어
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// ==================== API 엔드포인트 ====================

// 헬스 체크 엔드포인트
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'Membership Email Service',
    version: '1.0.0',
  });
});

// AWS SES 설정 확인 엔드포인트 (개발용)
app.get('/api/config-check', (req, res) => {
  const hasAwsConfig = !!(
    process.env.AWS_REGION &&
    process.env.AWS_ACCESS_KEY_ID &&
    process.env.AWS_SECRET_ACCESS_KEY &&
    process.env.SENDER_EMAIL
  );

  res.json({
    configured: hasAwsConfig,
    region: process.env.AWS_REGION || 'Not set',
    senderEmail: process.env.SENDER_EMAIL || 'Not set',
    // 보안상 실제 키는 표시하지 않음
    hasAccessKey: !!process.env.AWS_ACCESS_KEY_ID,
    hasSecretKey: !!process.env.AWS_SECRET_ACCESS_KEY,
  });
});

/**
 * 멤버십 결제 완료 후 이메일 발송 API
 * POST /api/membership/payment-complete
 * 
 * Request Body:
 * {
 *   "customerEmail": "customer@example.com",
 *   "customerName": "홍길동",
 *   "membershipType": "Premium",
 *   "paymentAmount": "29,900",
 *   "orderId": "ORD-20231210-12345"
 * }
 */
app.post(
  '/api/membership/payment-complete',
  emailLimiter,
  verifyApiKey,
  async (req, res) => {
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
          required: ['customerEmail', 'customerName', 'membershipType', 'paymentAmount', 'orderId'],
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

      // 주문 번호 형식 검증 (선택사항)
      if (typeof orderId !== 'string' || orderId.trim().length < 5) {
        return res.status(400).json({
          success: false,
          message: '유효하지 않은 주문 번호입니다.',
        });
      }

      console.log('📧 이메일 발송 요청:', {
        orderId,
        customerEmail,
        membershipType,
      });

      // 이메일 발송
      const emailResult = await sendMembershipEmail({
        customerEmail,
        customerName,
        membershipType,
        paymentAmount,
        paymentDate: new Date().toLocaleString('ko-KR', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
        orderId,
      });

      // 성공 응답
      res.status(200).json({
        success: true,
        message: '멤버십 결제가 완료되었고 이메일이 발송되었습니다.',
        data: {
          messageId: emailResult.messageId,
          orderId: orderId,
          sentTo: customerEmail,
          sentAt: new Date().toISOString(),
        },
      });

    } catch (error) {
      console.error('❌ 결제 완료 처리 중 오류:', error);
      
      res.status(500).json({
        success: false,
        message: '이메일 발송 중 오류가 발생했습니다.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  }
);

// 404 핸들러
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: '요청하신 엔드포인트를 찾을 수 없습니다.',
  });
});

// 에러 핸들러
app.use((err, req, res, next) => {
  console.error('서버 오류:', err);
  res.status(500).json({
    success: false,
    message: '서버 내부 오류가 발생했습니다.',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// 서버 시작
app.listen(PORT, () => {
  console.log('');
  console.log('🚀 ================================');
  console.log(`   서버가 포트 ${PORT}에서 실행 중`);
  console.log('   ================================');
  console.log('');
  console.log('📧 AWS SES 설정:');
  console.log(`   Region: ${process.env.AWS_REGION || '❌ 설정 안됨'}`);
  console.log(`   Sender: ${process.env.SENDER_EMAIL || '❌ 설정 안됨'}`);
  console.log(`   API Key 보호: ${process.env.BACKEND_API_KEY ? '✅ 활성화' : '⚠️  비활성화'}`);
  console.log('');
  console.log('🌐 엔드포인트:');
  console.log(`   Health Check: http://localhost:${PORT}/health`);
  console.log(`   Config Check: http://localhost:${PORT}/api/config-check`);
  console.log(`   Email API: http://localhost:${PORT}/api/membership/payment-complete`);
  console.log('');
  console.log('💡 Tip: .env 파일을 설정하세요!');
  console.log('   cp .env.example .env');
  console.log('');
});
