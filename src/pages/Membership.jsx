import React, { useState } from 'react';
import { sendMembershipPaymentEmail } from '../services/emailApi';

const Membership = () => {
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    membershipType: '베이직',
    paymentAmount: '',
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const membershipTypes = [
    { value: '베이직', label: '베이직 멤버십', price: '9,900원' },
    { value: '프리미엄', label: '프리미엄 멤버십', price: '19,900원' },
    { value: 'VIP', label: 'VIP 멤버십', price: '39,900원' },
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleMembershipTypeChange = (e) => {
    const selectedType = membershipTypes.find((type) => type.value === e.target.value);
    setFormData((prev) => ({
      ...prev,
      membershipType: e.target.value,
      paymentAmount: selectedType ? selectedType.price : '',
    }));
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setMessage({ type: '', text: '' });

    // 간단한 유효성 검사
    if (!formData.customerName || !formData.customerEmail) {
      setMessage({ type: 'error', text: '이름과 이메일을 입력해주세요.' });
      setIsProcessing(false);
      return;
    }

    // 이메일 형식 검사
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.customerEmail)) {
      setMessage({ type: 'error', text: '올바른 이메일 주소를 입력해주세요.' });
      setIsProcessing(false);
      return;
    }

    try {
      // 실제 결제 프로세스는 여기에 구현 (예: 결제 API 호출)
      // 여기서는 예시로 결제 성공을 가정합니다
      
      // 결제 완료 후 이메일 전송
      const result = await sendMembershipPaymentEmail({
        customerEmail: formData.customerEmail,
        customerName: formData.customerName,
        membershipType: formData.membershipType,
        paymentAmount: formData.paymentAmount,
      });

      if (result.success) {
        setMessage({
          type: 'success',
          text: `결제가 완료되었습니다! 확인 이메일이 ${formData.customerEmail}로 전송되었습니다.`,
        });
        
        // 폼 초기화
        setFormData({
          customerName: '',
          customerEmail: '',
          membershipType: '베이직',
          paymentAmount: '',
        });
      }
    } catch (error) {
      console.error('결제/이메일 전송 오류:', error);
      setMessage({
        type: 'error',
        text: `오류가 발생했습니다: ${error.message}`,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-4">
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold mb-6 text-center">멤버십 결제</h1>

        <form onSubmit={handlePayment} className="space-y-4">
          {/* 고객 이름 */}
          <div>
            <label htmlFor="customerName" className="block text-sm font-medium mb-2">
              이름
            </label>
            <input
              type="text"
              id="customerName"
              name="customerName"
              value={formData.customerName}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-blue-500 text-white"
              placeholder="홍길동"
            />
          </div>

          {/* 고객 이메일 */}
          <div>
            <label htmlFor="customerEmail" className="block text-sm font-medium mb-2">
              이메일 주소
            </label>
            <input
              type="email"
              id="customerEmail"
              name="customerEmail"
              value={formData.customerEmail}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-blue-500 text-white"
              placeholder="customer@example.com"
            />
          </div>

          {/* 멤버십 유형 */}
          <div>
            <label htmlFor="membershipType" className="block text-sm font-medium mb-2">
              멤버십 유형
            </label>
            <select
              id="membershipType"
              name="membershipType"
              value={formData.membershipType}
              onChange={handleMembershipTypeChange}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-blue-500 text-white"
            >
              {membershipTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label} - {type.price}
                </option>
              ))}
            </select>
          </div>

          {/* 결제 금액 표시 */}
          <div className="bg-gray-700 p-4 rounded">
            <div className="flex justify-between items-center">
              <span className="font-medium">결제 금액:</span>
              <span className="text-xl font-bold text-blue-400">
                {formData.paymentAmount || '0원'}
              </span>
            </div>
          </div>

          {/* 메시지 표시 */}
          {message.text && (
            <div
              className={`p-4 rounded ${
                message.type === 'success'
                  ? 'bg-green-600 text-white'
                  : 'bg-red-600 text-white'
              }`}
            >
              {message.text}
            </div>
          )}

          {/* 결제 버튼 */}
          <button
            type="submit"
            disabled={isProcessing}
            className={`w-full py-3 rounded font-semibold transition-colors ${
              isProcessing
                ? 'bg-gray-600 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isProcessing ? '처리 중...' : '결제하기'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Membership;
