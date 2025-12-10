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

  const companyName = process.env.COMPANY_NAME || '회사명';
  const websiteUrl = process.env.WEBSITE_URL || 'https://yourwebsite.com';

  // 이메일 HTML 템플릿
  const htmlBody = `
    <!DOCTYPE html>
    <html lang="ko">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body {
            margin: 0;
            padding: 0;
            font-family: 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f4f4f4;
          }
          .container {
            max-width: 600px;
            margin: 20px auto;
            background-color: #ffffff;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px 20px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            font-size: 28px;
            font-weight: bold;
          }
          .header p {
            margin: 10px 0 0 0;
            font-size: 16px;
            opacity: 0.9;
          }
          .content {
            padding: 40px 30px;
          }
          .greeting {
            font-size: 18px;
            margin-bottom: 20px;
          }
          .info-box {
            background-color: #f9fafb;
            padding: 25px;
            margin: 25px 0;
            border-radius: 8px;
            border-left: 4px solid #667eea;
          }
          .info-box h3 {
            margin: 0 0 15px 0;
            font-size: 18px;
            color: #667eea;
          }
          .info-row {
            display: flex;
            justify-content: space-between;
            margin: 10px 0;
            padding: 8px 0;
            border-bottom: 1px solid #e5e7eb;
          }
          .info-row:last-child {
            border-bottom: none;
          }
          .info-label {
            font-weight: 600;
            color: #6b7280;
          }
          .info-value {
            color: #1f2937;
            font-weight: 500;
          }
          .button-container {
            text-align: center;
            margin: 30px 0;
          }
          .button {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 14px 40px;
            text-decoration: none;
            border-radius: 50px;
            font-size: 16px;
            font-weight: bold;
            box-shadow: 0 4px 6px rgba(102, 126, 234, 0.3);
            transition: transform 0.2s;
          }
          .button:hover {
            transform: translateY(-2px);
          }
          .features {
            background-color: #f0fdf4;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .features h4 {
            margin: 0 0 15px 0;
            color: #059669;
          }
          .features ul {
            margin: 0;
            padding-left: 20px;
          }
          .features li {
            margin: 8px 0;
            color: #065f46;
          }
          .footer {
            background-color: #f9fafb;
            padding: 30px;
            text-align: center;
            border-top: 1px solid #e5e7eb;
          }
          .footer p {
            margin: 5px 0;
            font-size: 13px;
            color: #6b7280;
          }
          .footer a {
            color: #667eea;
            text-decoration: none;
          }
          @media only screen and (max-width: 600px) {
            .container {
              margin: 0;
              border-radius: 0;
            }
            .content {
              padding: 30px 20px;
            }
            .info-box {
              padding: 20px 15px;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 결제 완료</h1>
            <p>멤버십 가입을 환영합니다!</p>
          </div>
          
          <div class="content">
            <p class="greeting">
              <strong>${customerName}</strong>님, 안녕하세요!
            </p>
            <p>
              ${companyName} ${membershipType} 멤버십 결제가 성공적으로 완료되었습니다.<br>
              저희 서비스를 이용해 주셔서 진심으로 감사드립니다.
            </p>
            
            <div class="info-box">
              <h3>📋 결제 상세 정보</h3>
              <div class="info-row">
                <span class="info-label">주문 번호</span>
                <span class="info-value">${orderId}</span>
              </div>
              <div class="info-row">
                <span class="info-label">멤버십 타입</span>
                <span class="info-value">${membershipType}</span>
              </div>
              <div class="info-row">
                <span class="info-label">결제 금액</span>
                <span class="info-value">${paymentAmount}원</span>
              </div>
              <div class="info-row">
                <span class="info-label">결제 일시</span>
                <span class="info-value">${paymentDate}</span>
              </div>
            </div>
            
            <div class="features">
              <h4>✨ 이제 다음 기능을 모두 이용하실 수 있습니다</h4>
              <ul>
                <li>모든 프리미엄 콘텐츠 무제한 이용</li>
                <li>광고 없는 깨끗한 환경</li>
                <li>우선 고객 지원 서비스</li>
                <li>특별 이벤트 및 혜택 제공</li>
              </ul>
            </div>
            
            <div class="button-container">
              <a href="${websiteUrl}/mypage" class="button">마이페이지로 이동 →</a>
            </div>
            
            <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">
              💡 <strong>유용한 팁:</strong> 마이페이지에서 결제 내역을 확인하고<br>
              멤버십 혜택을 자세히 살펴보실 수 있습니다.
            </p>
          </div>
          
          <div class="footer">
            <p><strong>${companyName}</strong></p>
            <p>본 이메일은 발신 전용입니다.</p>
            <p>문의사항은 <a href="${websiteUrl}/support">고객센터</a>를 이용해주세요.</p>
            <p style="margin-top: 15px;">© 2025 ${companyName}. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  // 텍스트 버전 (HTML을 지원하지 않는 이메일 클라이언트용)
  const textBody = `
${companyName} 멤버십 결제 완료

${customerName}님, 안녕하세요!

${membershipType} 멤버십 결제가 성공적으로 완료되었습니다.

━━━━━━━━━━━━━━━━━━━━
📋 결제 상세 정보
━━━━━━━━━━━━━━━━━━━━

주문 번호: ${orderId}
멤버십 타입: ${membershipType}
결제 금액: ${paymentAmount}원
결제 일시: ${paymentDate}

━━━━━━━━━━━━━━━━━━━━

이제 프리미엄 기능을 모두 이용하실 수 있습니다!

마이페이지: ${websiteUrl}/mypage

감사합니다.
${companyName} 드림
  `;

  // AWS SES 이메일 발송 파라미터
  const params = {
    Source: process.env.SENDER_EMAIL, // 발신자 (인증된 이메일)
    Destination: {
      ToAddresses: [customerEmail], // 수신자
    },
    Message: {
      Subject: {
        Data: `[${companyName}] ${membershipType} 멤버십 결제가 완료되었습니다 🎉`,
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
    
    console.log('✅ 이메일 발송 성공:', {
      messageId: response.MessageId,
      recipient: customerEmail,
      orderId: orderId,
    });
    
    return {
      success: true,
      messageId: response.MessageId,
    };
  } catch (error) {
    console.error('❌ 이메일 발송 실패:', {
      error: error.message,
      recipient: customerEmail,
      orderId: orderId,
    });
    
    throw new Error(`이메일 발송 중 오류 발생: ${error.message}`);
  }
}
