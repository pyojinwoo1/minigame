import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { sendMembershipEmail } from './services/emailService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 미들웨어
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// 헬스 체크 엔드포인트
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Email service is running' });
});

// 멤버십 결제 완료 이메일 전송 API
app.post('/api/send-membership-email', async (req, res) => {
  try {
    const { customerEmail, customerName, membershipType, paymentAmount, paymentDate } = req.body;

    // 필수 필드 검증
    if (!customerEmail || !customerName || !membershipType) {
      return res.status(400).json({
        success: false,
        error: '필수 필드가 누락되었습니다: customerEmail, customerName, membershipType'
      });
    }

    // 이메일 전송
    const result = await sendMembershipEmail({
      to: customerEmail,
      customerName: customerName,
      membershipType: membershipType,
      paymentAmount: paymentAmount || 'N/A',
      paymentDate: paymentDate || new Date().toISOString()
    });

    res.json({
      success: true,
      message: '이메일이 성공적으로 전송되었습니다',
      messageId: result.MessageId
    });

  } catch (error) {
    console.error('이메일 전송 오류:', error);
    res.status(500).json({
      success: false,
      error: '이메일 전송 중 오류가 발생했습니다',
      details: error.message
    });
  }
});

// 서버 시작
app.listen(PORT, () => {
  console.log(`서버가 포트 ${PORT}에서 실행 중입니다`);
  console.log(`환경: ${process.env.NODE_ENV || 'development'}`);
  console.log(`발신 이메일: ${process.env.FROM_EMAIL || '설정되지 않음'}`);
});
