import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { sendMembershipPaymentEmail } from './services/emailService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// 미들웨어
app.use(cors());
app.use(express.json());

// 멤버십 결제 이메일 전송 API
app.post('/api/membership/payment-email', async (req, res) => {
  try {
    const { customerEmail, customerName, membershipType, paymentAmount, paymentDate } = req.body;

    // 필수 필드 검증
    if (!customerEmail || !customerName || !membershipType || !paymentAmount) {
      return res.status(400).json({
        success: false,
        message: '필수 정보가 누락되었습니다. (customerEmail, customerName, membershipType, paymentAmount 필요)'
      });
    }

    // 이메일 전송
    const result = await sendMembershipPaymentEmail({
      customerEmail,
      customerName,
      membershipType,
      paymentAmount,
      paymentDate: paymentDate || new Date().toISOString()
    });

    res.json({
      success: true,
      message: '이메일이 성공적으로 전송되었습니다.',
      messageId: result.MessageId
    });

  } catch (error) {
    console.error('이메일 전송 오류:', error);
    res.status(500).json({
      success: false,
      message: '이메일 전송 중 오류가 발생했습니다.',
      error: error.message
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'membership-payment-email-service' });
});

app.listen(PORT, () => {
  console.log(`서버가 포트 ${PORT}에서 실행 중입니다.`);
});
