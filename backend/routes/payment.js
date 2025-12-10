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
