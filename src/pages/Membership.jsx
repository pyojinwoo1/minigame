import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Membership = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
  });

  // 멤버십 플랜 정보
  const membershipPlans = [
    {
      id: 'basic',
      name: 'Basic',
      price: '9,900',
      features: ['기본 게임 이용', '광고 포함', '일반 지원'],
    },
    {
      id: 'premium',
      name: 'Premium',
      price: '29,900',
      features: ['모든 게임 무제한', '광고 없음', '우선 지원', '특별 이벤트'],
      popular: true,
    },
    {
      id: 'pro',
      name: 'Pro',
      price: '49,900',
      features: ['Premium 모든 기능', 'VIP 전용 콘텐츠', '1:1 코칭', '특별 혜택'],
    },
  ];

  // 결제 완료 후 이메일 발송 API 호출
  const sendPaymentEmail = async (paymentData) => {
    try {
      const response = await fetch('http://localhost:3000/api/membership/payment-complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // API 키가 설정된 경우 추가
          // 'X-API-Key': 'your_api_key_here',
        },
        body: JSON.stringify({
          customerEmail: paymentData.email,
          customerName: paymentData.name,
          membershipType: paymentData.membershipType,
          paymentAmount: paymentData.amount,
          orderId: paymentData.orderId,
        }),
      });

      const result = await response.json();

      if (result.success) {
        console.log('✅ 이메일 발송 성공:', result);
        return true;
      } else {
        console.error('❌ 이메일 발송 실패:', result.message);
        return false;
      }
    } catch (error) {
      console.error('❌ API 호출 오류:', error);
      return false;
    }
  };

  // 결제 처리 (데모용 - 실제로는 토스페이먼츠, 카카오페이 등 사용)
  const handlePayment = async () => {
    if (!selectedPlan) {
      alert('멤버십 플랜을 선택해주세요!');
      return;
    }

    if (!customerInfo.name || !customerInfo.email) {
      alert('이름과 이메일을 입력해주세요!');
      return;
    }

    // 이메일 형식 검증
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(customerInfo.email)) {
      alert('올바른 이메일 형식을 입력해주세요!');
      return;
    }

    setLoading(true);

    try {
      // 1단계: 실제 결제 처리 (데모에서는 시뮬레이션)
      console.log('💳 결제 처리 중...');
      
      // 실제로는 여기서 토스페이먼츠, 카카오페이 등의 결제 API 호출
      // 데모용으로 1초 대기
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 2단계: 결제 성공 시 주문 번호 생성
      const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const plan = membershipPlans.find(p => p.id === selectedPlan);

      console.log('✅ 결제 성공! 주문번호:', orderId);

      // 3단계: 백엔드에 이메일 발송 요청
      const emailSent = await sendPaymentEmail({
        email: customerInfo.email,
        name: customerInfo.name,
        membershipType: plan.name,
        amount: plan.price,
        orderId: orderId,
      });

      // 4단계: 사용자에게 결과 표시
      if (emailSent) {
        alert(
          `🎉 결제가 완료되었습니다!\n\n` +
          `주문번호: ${orderId}\n` +
          `멤버십: ${plan.name}\n` +
          `금액: ${plan.price}원\n\n` +
          `확인 이메일을 ${customerInfo.email}로 보내드렸습니다.`
        );
        
        // 성공 페이지로 이동 또는 홈으로
        navigate('/');
      } else {
        alert(
          '결제는 완료되었으나 이메일 발송에 실패했습니다.\n' +
          '고객센터로 문의해주세요.'
        );
      }

    } catch (error) {
      console.error('결제 처리 중 오류:', error);
      alert('결제 처리 중 오류가 발생했습니다.\n다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* 헤더 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            멤버십 가입
          </h1>
          <p className="text-xl text-gray-300">
            프리미엄 기능을 모두 이용하세요
          </p>
        </div>

        {/* 멤버십 플랜 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {membershipPlans.map((plan) => (
            <div
              key={plan.id}
              onClick={() => setSelectedPlan(plan.id)}
              className={`relative cursor-pointer rounded-xl p-6 transition-all ${
                selectedPlan === plan.id
                  ? 'bg-gradient-to-br from-purple-600 to-blue-600 scale-105 shadow-2xl'
                  : 'bg-gray-800 hover:bg-gray-750 shadow-lg'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-yellow-500 text-black px-4 py-1 rounded-full text-sm font-bold">
                    인기 ⭐
                  </span>
                </div>
              )}

              <div className="text-center mb-4">
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <div className="text-4xl font-bold mb-1">
                  {plan.price}
                  <span className="text-lg font-normal">원</span>
                </div>
                <p className="text-sm text-gray-300">/ 월</p>
              </div>

              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center">
                    <svg
                      className="w-5 h-5 mr-2 text-green-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="text-center">
                {selectedPlan === plan.id ? (
                  <div className="bg-white text-purple-600 py-2 rounded-lg font-bold">
                    선택됨 ✓
                  </div>
                ) : (
                  <div className="text-gray-400 py-2">
                    클릭하여 선택
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* 고객 정보 입력 */}
        {selectedPlan && (
          <div className="max-w-md mx-auto bg-gray-800 rounded-xl p-8 mb-8">
            <h2 className="text-2xl font-bold mb-6 text-center">
              결제 정보 입력
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  이름 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="홍길동"
                  value={customerInfo.name}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-gray-700 border border-gray-600 focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  이메일 <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={customerInfo.email}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-gray-700 border border-gray-600 focus:border-purple-500 focus:outline-none"
                />
                <p className="text-xs text-gray-400 mt-1">
                  결제 확인 이메일이 발송됩니다
                </p>
              </div>

              <button
                onClick={handlePayment}
                disabled={loading}
                className={`w-full py-4 rounded-lg font-bold text-lg transition-all ${
                  loading
                    ? 'bg-gray-600 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 shadow-lg hover:shadow-xl'
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    처리 중...
                  </span>
                ) : (
                  `${membershipPlans.find(p => p.id === selectedPlan)?.price}원 결제하기`
                )}
              </button>
            </div>
          </div>
        )}

        {/* 안내 사항 */}
        <div className="max-w-2xl mx-auto bg-blue-900/30 border border-blue-500/50 rounded-lg p-6">
          <h3 className="text-lg font-bold mb-3 flex items-center">
            <svg
              className="w-6 h-6 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            안내 사항
          </h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>• 결제 완료 후 입력하신 이메일로 확인 메일이 발송됩니다.</li>
            <li>• 멤버십은 결제 즉시 활성화되며 30일 단위로 자동 갱신됩니다.</li>
            <li>• 언제든지 마이페이지에서 멤버십을 해지할 수 있습니다.</li>
            <li>• 문의사항은 고객센터로 연락해주세요.</li>
          </ul>
        </div>

        {/* 뒤로 가기 버튼 */}
        <div className="text-center mt-8">
          <button
            onClick={() => navigate('/')}
            className="text-gray-400 hover:text-white transition-colors"
          >
            ← 홈으로 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
};

export default Membership;
