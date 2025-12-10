import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

// AWS SES 클라이언트 초기화
const sesClient = new SESClient({
  region: process.env.AWS_REGION || 'ap-northeast-2', // 서울 리전
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

/**
 * 멤버십 결제 확인 이메일 전송
 * @param {Object} params - 이메일 전송에 필요한 정보
 * @param {string} params.customerEmail - 고객 이메일 주소
 * @param {string} params.customerName - 고객 이름
 * @param {string} params.membershipType - 멤버십 유형
 * @param {number} params.paymentAmount - 결제 금액
 * @param {string} params.paymentDate - 결제 일시 (ISO 형식)
 * @returns {Promise<Object>} SES 전송 결과
 */
export async function sendMembershipPaymentEmail({
  customerEmail,
  customerName,
  membershipType,
  paymentAmount,
  paymentDate
}) {
  // 발신자 이메일 (AWS SES에서 인증된 이메일 주소)
  const fromEmail = process.env.FROM_EMAIL || 'noreply@yourcompany.com';
  
  // 이메일 제목
  const subject = `[${process.env.COMPANY_NAME || '회사명'}] 멤버십 결제가 완료되었습니다`;

  // 이메일 본문 (HTML 형식)
  const htmlBody = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body {
          font-family: 'Malgun Gothic', Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background-color: #4F46E5;
          color: white;
          padding: 20px;
          text-align: center;
          border-radius: 8px 8px 0 0;
        }
        .content {
          background-color: #f9fafb;
          padding: 30px;
          border: 1px solid #e5e7eb;
        }
        .info-box {
          background-color: white;
          padding: 20px;
          border-radius: 8px;
          margin: 20px 0;
          border-left: 4px solid #4F46E5;
        }
        .info-row {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px solid #e5e7eb;
        }
        .info-row:last-child {
          border-bottom: none;
        }
        .info-label {
          font-weight: bold;
          color: #6b7280;
        }
        .info-value {
          color: #111827;
        }
        .footer {
          text-align: center;
          padding: 20px;
          color: #6b7280;
          font-size: 14px;
        }
        .amount {
          font-size: 24px;
          font-weight: bold;
          color: #4F46E5;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>멤버십 결제 완료</h1>
      </div>
      <div class="content">
        <p>안녕하세요, <strong>${customerName}</strong>님!</p>
        <p>멤버십 결제가 성공적으로 완료되었습니다. 아래 결제 정보를 확인해주세요.</p>
        
        <div class="info-box">
          <div class="info-row">
            <span class="info-label">멤버십 유형</span>
            <span class="info-value">${membershipType}</span>
          </div>
          <div class="info-row">
            <span class="info-label">결제 금액</span>
            <span class="info-value amount">${paymentAmount.toLocaleString('ko-KR')}원</span>
          </div>
          <div class="info-row">
            <span class="info-label">결제 일시</span>
            <span class="info-value">${new Date(paymentDate).toLocaleString('ko-KR')}</span>
          </div>
        </div>

        <p>멤버십 혜택을 이용하시려면 로그인 후 마이페이지에서 확인하실 수 있습니다.</p>
        <p>문의사항이 있으시면 고객센터로 연락주시기 바랍니다.</p>
      </div>
      <div class="footer">
        <p>© ${new Date().getFullYear()} ${process.env.COMPANY_NAME || '회사명'}. All rights reserved.</p>
      </div>
    </body>
    </html>
  `;

  // 텍스트 형식 본문 (HTML을 지원하지 않는 클라이언트용)
  const textBody = `
안녕하세요, ${customerName}님!

멤버십 결제가 성공적으로 완료되었습니다.

[결제 정보]
- 멤버십 유형: ${membershipType}
- 결제 금액: ${paymentAmount.toLocaleString('ko-KR')}원
- 결제 일시: ${new Date(paymentDate).toLocaleString('ko-KR')}

멤버십 혜택을 이용하시려면 로그인 후 마이페이지에서 확인하실 수 있습니다.
문의사항이 있으시면 고객센터로 연락주시기 바랍니다.

© ${new Date().getFullYear()} ${process.env.COMPANY_NAME || '회사명'}
  `;

  // SES 이메일 전송 명령 생성
  const command = new SendEmailCommand({
    Source: fromEmail,
    Destination: {
      ToAddresses: [customerEmail]
    },
    Message: {
      Subject: {
        Data: subject,
        Charset: 'UTF-8'
      },
      Body: {
        Html: {
          Data: htmlBody,
          Charset: 'UTF-8'
        },
        Text: {
          Data: textBody,
          Charset: 'UTF-8'
        }
      }
    }
  });

  // 이메일 전송 실행
  const response = await sesClient.send(command);
  return response;
}
