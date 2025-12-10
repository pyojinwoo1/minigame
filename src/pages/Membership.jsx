import React, { useState } from 'react';

const Membership = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    membershipType: 'basic',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const membershipPlans = {
    basic: { 
      name: '베이직', 
      price: 4900, 
      description: '기본 기능 이용',
      features: ['미니게임 제한적 이용', '기본 스킨', '일반 지원']
    },
    premium: { 
      name: '프리미엄', 
      price: 9900, 
      description: '모든 기능 + 프리미엄 혜택',
      features: ['미니게임 무제한', '프리미엄 스킨', '광고 제거', '우선 지원']
    },
    vip: { 
      name: 'VIP', 
      price: 19900, 
      description: '최고급 서비스 + 전용 지원',
      features: ['모든 프리미엄 혜택', 'VIP 전용 스킨', '전용 고객 지원', '신규 기능 우선 체험']
    },
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // 실제 결제 API 호출 (예: 토스페이먼츠, 아임포트 등)
      // const paymentResult = await processPayment(formData);
      
      // 결제 성공 후 백엔드에 이메일 전송 요청
      const response = await fetch('http://localhost:5000/api/payment/membership/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          membershipType: membershipPlans[formData.membershipType].name,
          price: membershipPlans[formData.membershipType].price,
          orderId: `ORD-${Date.now()}`, // 실제로는 결제 시스템에서 받아야 함
          paymentMethod: 'card',
        }),
      });

      const result = await response.json();

      if (result.success) {
        setMessage({
          type: 'success',
          text: '결제가 완료되었습니다! 이메일을 확인해주세요.',
        });
        // 폼 초기화
        setFormData({ name: '', email: '', membershipType: 'basic' });
        
        // 3초 후 메시지 자동 제거
        setTimeout(() => {
          setMessage({ type: '', text: '' });
        }, 5000);
      } else {
        setMessage({
          type: 'error',
          text: result.message || '결제 처리 중 오류가 발생했습니다.',
        });
      }
    } catch (error) {
      console.error('결제 오류:', error);
      setMessage({
        type: 'error',
        text: '서버와 통신 중 오류가 발생했습니다. 백엔드 서버가 실행 중인지 확인해주세요.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            멤버십 선택
          </h1>
          <p className="text-xl text-gray-400">
            최고의 게임 경험을 위한 멤버십을 선택하세요
          </p>
        </div>

        {/* 멤버십 플랜 */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {Object.entries(membershipPlans).map(([key, plan]) => (
            <div
              key={key}
              className={`bg-gray-800 p-8 rounded-2xl border-2 transition-all cursor-pointer transform hover:scale-105 ${
                formData.membershipType === key
                  ? 'border-purple-500 shadow-2xl shadow-purple-500/50'
                  : 'border-gray-700 hover:border-gray-600'
              }`}
              onClick={() => setFormData({ ...formData, membershipType: key })}
            >
              <div className="text-center mb-6">
                <h3 className="text-3xl font-bold text-white mb-3">{plan.name}</h3>
                <div className="flex items-baseline justify-center">
                  <span className="text-5xl font-bold text-purple-400">
                    {plan.price.toLocaleString()}
                  </span>
                  <span className="text-xl text-gray-400 ml-2">원/월</span>
                </div>
                <p className="text-gray-400 mt-3">{plan.description}</p>
              </div>
              
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center text-gray-300">
                    <svg className="w-5 h-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
              
              {formData.membershipType === key && (
                <div className="bg-purple-500 text-white text-center py-2 rounded-lg font-bold">
                  선택됨 ✓
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 결제 폼 */}
        <div className="max-w-2xl mx-auto bg-gray-800 p-8 rounded-2xl shadow-2xl">
          <h2 className="text-3xl font-bold text-white mb-6 text-center">결제 정보</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-white mb-2 font-semibold">이름</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                placeholder="홍길동"
              />
            </div>

            <div>
              <label className="block text-white mb-2 font-semibold">이메일</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                placeholder="example@email.com"
              />
              <p className="text-sm text-gray-400 mt-2">
                💌 결제 완료 후 이 이메일로 영수증이 자동 전송됩니다.
              </p>
            </div>

            <div className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 p-6 rounded-lg border border-purple-500/30">
              <div className="flex justify-between text-white mb-3">
                <span className="text-lg">선택한 플랜:</span>
                <span className="font-bold text-xl">
                  {membershipPlans[formData.membershipType].name}
                </span>
              </div>
              <div className="flex justify-between text-white text-2xl font-bold">
                <span>결제 금액:</span>
                <span className="text-purple-400">
                  {membershipPlans[formData.membershipType].price.toLocaleString()}원
                </span>
              </div>
            </div>

            {message.text && (
              <div
                className={`p-4 rounded-lg font-semibold ${
                  message.type === 'success'
                    ? 'bg-green-500/20 text-green-400 border border-green-500'
                    : 'bg-red-500/20 text-red-400 border border-red-500'
                }`}
              >
                {message.text}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-4 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-lg shadow-lg"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  처리 중...
                </span>
              ) : (
                '💳 결제하기'
              )}
            </button>

            <p className="text-center text-gray-400 text-sm">
              결제 후 언제든지 해지 가능합니다. 환불 정책은 
              <a href="#" className="text-purple-400 hover:underline ml-1">여기</a>를 참고하세요.
            </p>
          </form>
        </div>

        {/* 안내 문구 */}
        <div className="max-w-2xl mx-auto mt-8 p-6 bg-blue-900/20 border border-blue-500/30 rounded-lg">
          <h3 className="text-white font-bold mb-2 flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            테스트 안내
          </h3>
          <p className="text-gray-300 text-sm">
            이 페이지는 데모 버전입니다. 실제 결제는 진행되지 않으며, 
            입력한 이메일로 테스트 영수증이 전송됩니다. 
            백엔드 서버가 실행 중이고 AWS SES가 설정되어 있어야 합니다.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Membership;
