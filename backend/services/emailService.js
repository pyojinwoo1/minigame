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
