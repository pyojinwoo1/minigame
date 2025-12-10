# 🚀 빠른 시작 가이드

이 가이드를 따라하면 30분 안에 멤버십 이메일 전송 기능을 테스트할 수 있습니다!

## 📋 목차
1. [AWS SES 기본 설정](#1-aws-ses-기본-설정)
2. [백엔드 설정 및 실행](#2-백엔드-설정-및-실행)
3. [프론트엔드 실행](#3-프론트엔드-실행)
4. [테스트](#4-테스트)

---

## 1. AWS SES 기본 설정

### 1단계: AWS 계정 생성
- https://aws.amazon.com 에서 계정 생성
- 신용카드 등록 필요 (무료 티어 사용 가능)

### 2단계: IAM 사용자 생성
1. AWS Console → IAM → Users → Add user
2. User name: `ses-email-sender`
3. Access type: ✅ Programmatic access
4. Permissions: `AmazonSESFullAccess` 정책 연결
5. **중요**: Access Key ID와 Secret Access Key를 안전하게 저장!

### 3단계: 테스트용 이메일 인증
SES는 기본적으로 샌드박스 모드로 시작되어 **인증된 이메일로만** 전송 가능합니다.

1. AWS Console → Amazon Simple Email Service
2. 왼쪽 메뉴 → **Verified identities** → **Create identity**
3. Identity type: **Email address** 선택
4. 본인의 이메일 주소 입력 (테스트용)
5. **Create identity** 클릭
6. 이메일 확인 → 인증 링크 클릭

**🎯 첫 테스트를 위해 최소 1개의 이메일 인증이 필요합니다!**

---

## 2. 백엔드 설정 및 실행

### 1단계: 백엔드 폴더로 이동
```bash
cd backend
```

### 2단계: 패키지 설치
```bash
npm install
```

설치되는 패키지:
- express (API 서버)
- @aws-sdk/client-ses (AWS SES 클라이언트)
- cors (CORS 처리)
- dotenv (환경 변수)
- express-rate-limit (요청 제한)

### 3단계: 환경 변수 설정
```bash
# .env.example을 .env로 복사
cp .env.example .env
```

`.env` 파일을 열어서 다음 정보를 입력:

```env
# 서버 설정
PORT=5000
NODE_ENV=development

# AWS 설정
AWS_REGION=ap-northeast-2          # 서울 리전
AWS_ACCESS_KEY_ID=여기에_액세스_키_입력
AWS_SECRET_ACCESS_KEY=여기에_시크릿_키_입력

# 이메일 설정
SENDER_EMAIL=your-verified-email@gmail.com  # SES에서 인증한 이메일
COMPANY_NAME=우리회사
COMPANY_WEBSITE=http://localhost:5173

# 프론트엔드 URL (CORS)
FRONTEND_URL=http://localhost:5173
```

⚠️ **중요**: `SENDER_EMAIL`은 반드시 SES에서 인증한 이메일이어야 합니다!

### 4단계: 서버 실행
```bash
npm run dev
```

다음과 같은 메시지가 나오면 성공:
```
🚀 서버가 시작되었습니다!
📡 포트: 5000
🌍 환경: development
📧 발신자: your-email@gmail.com
🔗 프론트엔드: http://localhost:5173
```

---

## 3. 프론트엔드 실행

### 새 터미널 열기
백엔드 서버는 계속 실행 중이어야 하므로 **새 터미널**을 엽니다.

### 1단계: 프로젝트 루트로 이동
```bash
cd /workspace
```

### 2단계: 프론트엔드 실행
```bash
npm run dev
```

브라우저가 자동으로 열리거나, http://localhost:5173 으로 접속합니다.

---

## 4. 테스트

### 방법 1: 웹 인터페이스로 테스트 (추천)

1. 브라우저에서 http://localhost:5173 접속
2. **"⭐ 멤버십 가입하기"** 버튼 클릭
3. 원하는 멤버십 플랜 선택 (베이직/프리미엄/VIP)
4. 폼 작성:
   - **이름**: 홍길동
   - **이메일**: SES에서 인증한 이메일 주소
5. **💳 결제하기** 클릭
6. 이메일 수신함 확인!

### 방법 2: curl로 백엔드 직접 테스트

터미널에서 다음 명령어 실행:

```bash
curl -X POST http://localhost:5000/api/payment/test-email \
  -H "Content-Type: application/json" \
  -d '{"email":"your-verified-email@gmail.com"}'
```

**주의**: `your-verified-email@gmail.com`을 SES에서 인증한 이메일로 변경하세요!

성공 응답:
```json
{
  "success": true,
  "message": "테스트 이메일이 전송되었습니다.",
  "messageId": "010001234567..."
}
```

---

## ✅ 체크리스트

테스트 전에 다음을 확인하세요:

- [ ] AWS 계정 생성 완료
- [ ] IAM 사용자 생성 및 액세스 키 발급 완료
- [ ] SES에서 최소 1개 이메일 인증 완료
- [ ] 백엔드 `.env` 파일 설정 완료
- [ ] 백엔드 서버 실행 중 (포트 5000)
- [ ] 프론트엔드 서버 실행 중 (포트 5173)
- [ ] `SENDER_EMAIL`과 테스트 수신 이메일이 모두 SES에서 인증됨

---

## 🐛 문제 해결

### 문제 1: "Email address is not verified"
**원인**: 발신자 또는 수신자 이메일이 SES에서 인증되지 않음

**해결**:
1. AWS Console → SES → Verified identities 확인
2. 발신자 이메일(`SENDER_EMAIL`) 인증 확인
3. 샌드박스 모드에서는 수신자도 인증 필요

### 문제 2: "Missing credentials in config"
**원인**: AWS 액세스 키가 제대로 설정되지 않음

**해결**:
1. `backend/.env` 파일 확인
2. `AWS_ACCESS_KEY_ID`와 `AWS_SECRET_ACCESS_KEY` 확인
3. 값에 따옴표나 공백이 없는지 확인

### 문제 3: 백엔드 서버 연결 실패
**원인**: 백엔드 서버가 실행되지 않았거나 포트가 다름

**해결**:
1. 백엔드 터미널에서 서버 실행 확인
2. http://localhost:5000/health 접속해서 응답 확인
3. 포트가 이미 사용 중이면 `.env`에서 `PORT` 변경

### 문제 4: CORS 에러
**원인**: 프론트엔드와 백엔드 URL이 일치하지 않음

**해결**:
1. 백엔드 `.env`에서 `FRONTEND_URL=http://localhost:5173` 확인
2. 프론트엔드가 다른 포트를 사용하면 수정
3. 백엔드 서버 재시작

### 문제 5: npm install 실패
**원인**: Node.js 버전이 오래되었거나 네트워크 문제

**해결**:
```bash
# Node.js 버전 확인 (14 이상 필요)
node --version

# npm 캐시 클리어
npm cache clean --force

# 다시 설치
npm install
```

---

## 🎉 성공!

이메일을 받았다면 축하합니다! 이제 다음을 할 수 있습니다:

### 다음 단계

1. **프로덕션 환경 준비**
   - SES 샌드박스 모드 해제 신청
   - 도메인 인증 (no-reply@yourdomain.com)
   - DKIM/SPF 설정

2. **이메일 템플릿 커스터마이징**
   - `backend/templates/membershipEmail.js` 수정
   - 회사 로고 추가
   - 색상 및 디자인 변경

3. **실제 결제 연동**
   - 토스페이먼츠, 아임포트 등 결제 게이트웨이 연동
   - 결제 성공 후 이메일 전송 트리거

4. **데이터베이스 연동**
   - MongoDB, PostgreSQL 등
   - 결제 내역 저장
   - 멤버십 상태 관리

5. **배포**
   - 백엔드: Heroku, AWS EC2, Lambda
   - 프론트엔드: Vercel, Netlify

---

## 📚 더 알아보기

- **상세 가이드**: `/workspace/MEMBERSHIP_EMAIL_GUIDE.md`
- **백엔드 문서**: `/workspace/backend/README.md`
- **AWS SES 공식 문서**: https://docs.aws.amazon.com/ses/

---

## 💬 도움이 필요하신가요?

- AWS Support 티켓 열기
- Stack Overflow: `aws-ses` 태그
- GitHub Issues

**작성일**: 2025-12-10
