// test-email.js - 이메일 발송 테스트 스크립트
import dotenv from 'dotenv';
import { sendMembershipEmail } from './services/emailService.js';

dotenv.config();

async function testEmail() {
  console.log('📧 이메일 발송 테스트 시작...\n');

  // 테스트 데이터 (실제 이메일 주소로 변경하세요!)
  const testData = {
    customerEmail: 'your-test-email@example.com', // ⚠️ 실제 이메일로 변경!
    customerName: '홍길동',
    membershipType: 'Premium',
    paymentAmount: '29,900',
    paymentDate: new Date().toLocaleString('ko-KR'),
    orderId: 'TEST-' + Date.now(),
  };

  console.log('테스트 데이터:');
  console.log(JSON.stringify(testData, null, 2));
  console.log('\n발송 중...\n');

  try {
    const result = await sendMembershipEmail(testData);
    console.log('\n✅ 테스트 성공!');
    console.log('Message ID:', result.messageId);
    console.log('\n이메일을 확인해보세요:', testData.customerEmail);
  } catch (error) {
    console.error('\n❌ 테스트 실패!');
    console.error('오류:', error.message);
    console.error('\n확인 사항:');
    console.error('1. .env 파일의 AWS 설정이 올바른가요?');
    console.error('2. AWS SES에서 발신자 이메일이 인증되었나요?');
    console.error('3. Sandbox 모드인 경우 수신자 이메일도 인증되어야 합니다.');
  }
}

// 환경 변수 확인
console.log('🔧 환경 변수 확인:\n');
console.log('AWS_REGION:', process.env.AWS_REGION || '❌ 설정 안됨');
console.log('AWS_ACCESS_KEY_ID:', process.env.AWS_ACCESS_KEY_ID ? '✅ 설정됨' : '❌ 설정 안됨');
console.log('AWS_SECRET_ACCESS_KEY:', process.env.AWS_SECRET_ACCESS_KEY ? '✅ 설정됨' : '❌ 설정 안됨');
console.log('SENDER_EMAIL:', process.env.SENDER_EMAIL || '❌ 설정 안됨');
console.log('');

// 필수 환경 변수 확인
if (!process.env.AWS_REGION || !process.env.AWS_ACCESS_KEY_ID || 
    !process.env.AWS_SECRET_ACCESS_KEY || !process.env.SENDER_EMAIL) {
  console.error('❌ 환경 변수가 설정되지 않았습니다!');
  console.error('\n1. .env.example을 복사하여 .env 파일을 만드세요:');
  console.error('   cp .env.example .env');
  console.error('\n2. .env 파일에 실제 AWS 인증 정보를 입력하세요.');
  process.exit(1);
}

testEmail();
