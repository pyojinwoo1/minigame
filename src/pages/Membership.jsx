import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Membership = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    membershipType: 'basic',
    paymentAmount: 0
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const membershipPlans = {
    basic: { name: '베이직', price: 9900, features: ['기본 게임 접근', '광고 제거'] },
    premium: { name: '프리미엄', price: 19900, features: ['모든 게임 접근', '광고 제거', '우선 지원'] },
    vip: { name: 'VIP', price: 39900, features: ['모든 게임 접근', '광고 제거', '우선 지원', '특별 이벤트 참여'] }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      paymentAmount: name === 'membershipType' ? membershipPlans[value].price : prev.paymentAmount
    }));
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    
    // 입력 검증
    if (!formData.customerName.trim()) {
      setMessage({ type: 'error', text: '고객 이름을 입력해주세요.' });
      return;
    }
    
    if (!formData.customerEmail.trim() || !formData.customerEmail.includes('@')) {
      setMessage({ type: 'error', text: '유효한 이메일 주소를 입력해주세요.' });
      return;
    }

    setIsProcessing(true);
    setMessage({ type: '', text: '' });

    try {
      // 실제 결제 처리 로직은 여기에 추가 (PG사 연동 등)
      // 여기서는 결제 완료 후 이메일 전송만 처리
      
      // 결제 완료 후 이메일 전송 API 호출
      const response = await fetch('http://localhost:3001/api/membership/payment-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerEmail: formData.customerEmail,
          customerName: formData.customerName,
          membershipType: membershipPlans[formData.membershipType].name,
          paymentAmount: formData.paymentAmount,
          paymentDate: new Date().toISOString()
        })
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ 
          type: 'success', 
          text: `결제가 완료되었습니다! 확인 이메일이 ${formData.customerEmail}로 전송되었습니다.` 
        });
        
        // 3초 후 홈으로 이동
        setTimeout(() => {
          navigate('/');
        }, 3000);
      } else {
        setMessage({ type: 'error', text: data.message || '결제 처리 중 오류가 발생했습니다.' });
      }
    } catch (error) {
      console.error('결제 오류:', error);
      setMessage({ 
        type: 'error', 
        text: '서버 연결 오류가 발생했습니다. 서버가 실행 중인지 확인해주세요.' 
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8">멤버십 결제</h1>
        
        <div className="grid md:grid-cols-2 gap-8">
          {/* 멤버십 플랜 선택 */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-2xl font-bold mb-6">멤버십 플랜 선택</h2>
            <div className="space-y-4">
              {Object.entries(membershipPlans).map(([key, plan]) => (
                <label
                  key={key}
                  className={`block p-4 border-2 rounded-lg cursor-pointer transition ${
                    formData.membershipType === key
                      ? 'border-blue-500 bg-blue-900/20'
                      : 'border-gray-700 hover:border-gray-600'
                  }`}
                >
                  <input
                    type="radio"
                    name="membershipType"
                    value={key}
                    checked={formData.membershipType === key}
                    onChange={handleInputChange}
                    className="mr-3"
                  />
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-bold text-lg">{plan.name}</div>
                      <ul className="text-sm text-gray-400 mt-2">
                        {plan.features.map((feature, idx) => (
                          <li key={idx}>• {feature}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="text-2xl font-bold text-blue-400">
                      {plan.price.toLocaleString('ko-KR')}원
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* 결제 정보 입력 */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-2xl font-bold mb-6">결제 정보</h2>
            <form onSubmit={handlePayment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">고객 이름</label>
                <input
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="홍길동"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">이메일 주소</label>
                <input
                  type="email"
                  name="customerEmail"
                  value={formData.customerEmail}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="customer@example.com"
                  required
                />
              </div>

              <div className="bg-gray-700 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400">선택한 플랜</span>
                  <span className="font-bold">
                    {membershipPlans[formData.membershipType].name}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xl">
                  <span>결제 금액</span>
                  <span className="font-bold text-blue-400">
                    {formData.paymentAmount.toLocaleString('ko-KR')}원
                  </span>
                </div>
              </div>

              {message.text && (
                <div
                  className={`p-4 rounded-lg ${
                    message.type === 'success'
                      ? 'bg-green-900/50 border border-green-500'
                      : 'bg-red-900/50 border border-red-500'
                  }`}
                >
                  {message.text}
                </div>
              )}

              <button
                type="submit"
                disabled={isProcessing}
                className={`w-full py-3 rounded-lg font-bold text-lg transition ${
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
      </div>
    </div>
  );
};

export default Membership;
