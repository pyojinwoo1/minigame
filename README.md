# LOL 타이밍 미니게임 + 멤버십 시스템

리그 오브 레전드 타이밍 미니게임과 AWS SES를 활용한 멤버십 이메일 자동 전송 기능이 포함된 프로젝트입니다.

## 🎮 프로젝트 소개

### 기능
1. **강타 타이밍 맞추기** - 정확한 타이밍에 강타를 사용하는 미니게임
2. **존야 타이밍 맞추기** - 존야의 모래시계를 적절한 타이밍에 사용하는 미니게임
3. **멤버십 시스템** - 결제 시 고객 이메일로 영수증 자동 전송

### 기술 스택
- **프론트엔드**: React, Vite, Tailwind CSS, React Router
- **백엔드**: Node.js, Express
- **이메일**: AWS SES (Simple Email Service)
- **인프라**: AWS IAM

---

## 🚀 빠른 시작

### 필수 조건
- Node.js 14 이상
- AWS 계정 (무료 티어 사용 가능)
- npm 또는 yarn

### 설치 및 실행

#### 1. 프론트엔드 실행
```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

브라우저에서 http://localhost:5173 접속

#### 2. 백엔드 실행 (멤버십 이메일 기능)
```bash
# 백엔드 폴더로 이동
cd backend

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env
# .env 파일을 열어 AWS 정보 입력

# 개발 서버 실행
npm run dev
```

서버가 http://localhost:5000 에서 실행됩니다.

---

## 📖 상세 가이드

### 🔥 빠른 시작 (30분 완성)
처음 시작하시나요? **[QUICKSTART.md](./QUICKSTART.md)**를 따라하세요!
- AWS SES 기본 설정
- 백엔드/프론트엔드 실행
- 첫 테스트 이메일 전송

### 📚 완전한 가이드
프로덕션 배포까지 필요하신가요? **[MEMBERSHIP_EMAIL_GUIDE.md](./MEMBERSHIP_EMAIL_GUIDE.md)**를 참고하세요!
- 시스템 아키텍처 상세 설명
- AWS SES 프로덕션 설정
- 보안 가이드
- 배포 방법
- 트러블슈팅

### 🛠️ 백엔드 문서
백엔드 API에 대해 알고 싶으신가요? **[backend/README.md](./backend/README.md)**를 확인하세요!
- API 엔드포인트 명세
- 프로젝트 구조
- 테스트 방법

---

## 🎯 멤버십 기능 사용법

### 웹 인터페이스
1. 홈페이지에서 "⭐ 멤버십 가입하기" 클릭
2. 원하는 플랜 선택 (베이직/프리미엄/VIP)
3. 이름과 이메일 입력
4. 결제하기 클릭
5. 이메일 확인!

### API 직접 호출
```bash
curl -X POST http://localhost:5000/api/payment/membership/complete \
  -H "Content-Type: application/json" \
  -d '{
    "name": "홍길동",
    "email": "customer@example.com",
    "membershipType": "프리미엄",
    "price": 9900
  }'
```

---

## 📁 프로젝트 구조

```
/workspace/
├── src/                      # 프론트엔드 소스
│   ├── pages/
│   │   ├── Home.jsx         # 홈페이지
│   │   ├── Smite.jsx        # 강타 게임
│   │   ├── Zhonya.jsx       # 존야 게임
│   │   └── Membership.jsx   # 멤버십 페이지
│   ├── App.jsx
│   └── main.jsx
├── backend/                  # 백엔드 API
│   ├── server.js            # 메인 서버
│   ├── routes/              # API 라우트
│   ├── services/            # 비즈니스 로직
│   ├── config/              # AWS 설정
│   └── templates/           # 이메일 템플릿
├── QUICKSTART.md            # 빠른 시작 가이드
├── MEMBERSHIP_EMAIL_GUIDE.md # 상세 구현 가이드
└── README.md                # 이 파일
```

---

## 🔐 보안 주의사항

### ⚠️ 절대 하지 말아야 할 것
- `.env` 파일을 Git에 커밋하지 마세요
- AWS 액세스 키를 코드에 하드코딩하지 마세요
- 발신자 이메일은 반드시 SES에서 인증하세요

### ✅ 권장 사항
- IAM 사용자에 최소 권한만 부여
- 정기적으로 액세스 키 로테이션
- 프로덕션에서는 IAM 역할 사용
- Rate limiting 적용 (이미 구현됨)

---

## 💰 AWS SES 비용

AWS SES는 매우 저렴합니다:

| 발송량 | 비용 (월) |
|--------|-----------|
| 1,000건 | 약 130원 |
| 10,000건 | 약 1,300원 |
| 100,000건 | 약 13,000원 |

**첫 12개월은 매월 62,000건까지 무료!**

---

## 🐛 문제 해결

### 이메일이 전송되지 않을 때
1. SES 샌드박스 모드 확인
2. 발신자/수신자 이메일 인증 확인
3. AWS CloudWatch 로그 확인
4. 환경 변수 확인 (`.env`)

### CORS 에러
- 백엔드 `.env`에서 `FRONTEND_URL` 확인
- 백엔드 서버 재시작

### 더 자세한 문제 해결은 [QUICKSTART.md](./QUICKSTART.md#-문제-해결)를 참고하세요.

---

## 📝 License

MIT License

---

## 🤝 기여

이슈나 PR은 언제나 환영합니다!

---

## 📧 문의

프로젝트에 대한 질문이나 제안사항이 있으시면 이슈를 열어주세요.

**즐거운 개발 되세요! 🎉**
