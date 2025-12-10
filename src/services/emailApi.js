/**
 * 멤버십 결제 완료 이메일 전송 API 클라이언트
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

/**
 * 멤버십 결제 완료 이메일 전송
 * @param {Object} paymentData - 결제 정보
 * @param {string} paymentData.customerEmail - 고객 이메일 주소
 * @param {string} paymentData.customerName - 고객 이름
 * @param {string} paymentData.membershipType - 멤버십 유형 (예: "프리미엄", "베이직")
 * @param {string|number} paymentData.paymentAmount - 결제 금액
 * @param {string} paymentData.paymentDate - 결제 일자 (ISO 문자열, 선택사항)
 * @returns {Promise<Object>} API 응답
 */
export async function sendMembershipPaymentEmail(paymentData) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/send-membership-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customerEmail: paymentData.customerEmail,
        customerName: paymentData.customerName,
        membershipType: paymentData.membershipType,
        paymentAmount: paymentData.paymentAmount,
        paymentDate: paymentData.paymentDate || new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || '이메일 전송에 실패했습니다');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('이메일 전송 API 오류:', error);
    throw error;
  }
}
