import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import dotenv from 'dotenv';

dotenv.config();

// AWS SES 클라이언트 초기화
const sesClient = new SESClient({
  region: process.env.AWS_REGION || 'ap-northeast-2',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

/**
 * 멤버십 결제 완료 이메일 전송
 * @param {Object} params - 이메일 전송 파라미터
 * @param {string} params.to - 수신자 이메일 주소
 * @param {string} params.customerName - 고객 이름
 * @param {string} params.membershipType - 멤버십 유형
 * @param {string} params.paymentAmount - 결제 금액
 * @param {string} params.paymentDate - 결제 일자
 * @returns {Promise<Object>} SES 전송 결과
 */
export async function sendMembershipEmail({
  to,
  customerName,
  membershipType,
  paymentAmount,
  paymentDate
}) {
  const fromEmail = process.env.FROM_EMAIL;

  if (!fromEmail) {
    throw new Error('FROM_EMAIL 환경 변수가 설정되지 않았습니다');
  }

  // 이메일 제목
  const subject = `[${process.env.COMPANY_NAME || '회사'}] 멤버십 결제 완료 안내`;

  // 이메일 본문 (HTML)
  const htmlBody = `
    <!DOCTYPE html>
    <html lang="ko">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>멤버십 결제 완료</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background-color: #f4f4f4; padding: 20px; border-radius: 5px;">
        <h1 style="color: #2c3e50; text-align: center;">멤버십 결제 완료</h1>
        
        <div style="background-color: white; padding: 30px; border-radius: 5px; margin-top: 20px;">
          <p style="font-size: 16px;">안녕하세요, <strong>${customerName}</strong>님!</p>
          
          <p style="font-size: 16px;">멤버십 결제가 성공적으로 완료되었습니다.</p>
          
          <div style="background-color: #f9f9f9; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <h2 style="color: #2c3e50; margin-top: 0;">결제 정보</h2>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #ddd;"><strong>멤버십 유형:</strong></td>
                <td style="padding: 8px 0; border-bottom: 1px solid #ddd; text-align: right;">${membershipType}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #ddd;"><strong>결제 금액:</strong></td>
                <td style="padding: 8px 0; border-bottom: 1px solid #ddd; text-align: right;">${paymentAmount}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0;"><strong>결제 일자:</strong></td>
                <td style="padding: 8px 0; text-align: right;">${new Date(paymentDate).toLocaleDateString('ko-KR')}</td>
              </tr>
            </table>
          </div>
          
          <p style="font-size: 16px;">멤버십 혜택을 즐기시기 바랍니다.</p>
          
          <p style="font-size: 14px; color: #666; margin-top: 30px;">
            문의사항이 있으시면 고객센터로 연락 주시기 바랍니다.<br>
            감사합니다.
          </p>
        </div>
        
        <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
          <p>이 이메일은 자동으로 발송된 메일입니다.</p>
          <p>© ${new Date().getFullYear()} ${process.env.COMPANY_NAME || '회사'}. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  // 텍스트 버전 (HTML을 지원하지 않는 클라이언트용)
  const textBody = `
멤버십 결제 완료

안녕하세요, ${customerName}님!

멤버십 결제가 성공적으로 완료되었습니다.

결제 정보:
- 멤버십 유형: ${membershipType}
- 결제 금액: ${paymentAmount}
- 결제 일자: ${new Date(paymentDate).toLocaleDateString('ko-KR')}

멤버십 혜택을 즐기시기 바랍니다.

문의사항이 있으시면 고객센터로 연락 주시기 바랍니다.
감사합니다.

---
이 이메일은 자동으로 발송된 메일입니다.
© ${new Date().getFullYear()} ${process.env.COMPANY_NAME || '회사'}. All rights reserved.
  `;

  // SES 이메일 전송 명령 생성
  const command = new SendEmailCommand({
    Source: fromEmail,
    Destination: {
      ToAddresses: [to],
    },
    Message: {
      Subject: {
        Data: subject,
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
  });

  try {
    // 이메일 전송 실행
    const response = await sesClient.send(command);
    console.log('이메일 전송 성공:', response.MessageId);
    return response;
  } catch (error) {
    console.error('SES 이메일 전송 오류:', error);
    throw error;
  }
}
