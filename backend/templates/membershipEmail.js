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
