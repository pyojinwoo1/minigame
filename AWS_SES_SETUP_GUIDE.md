# AWS SES 설정 가이드

멤버십 결제 이메일 전송 기능을 위한 AWS SES 설정 방법을 단계별로 설명합니다.

## 📋 목차

1. [AWS 계정 준비](#1-aws-계정-준비)
2. [IAM 사용자 생성 및 권한 설정](#2-iam-사용자-생성-및-권한-설정)
3. [SES 이메일 인증](#3-ses-이메일-인증)
4. [샌드박스 제한 해제 (프로덕션용)](#4-샌드박스-제한-해제-프로덕션용)
5. [환경 변수 설정](#5-환경-변수-설정)
6. [테스트](#6-테스트)

---

## 1. AWS 계정 준비

1. [AWS 콘솔](https://console.aws.amazon.com/)에 로그인
2. 리전을 **서울 (ap-northeast-2)** 로 선택 (우측 상단)

---

## 2. IAM 사용자 생성 및 권한 설정

### 2.1 IAM 사용자 생성

1. AWS 콘솔에서 **IAM** 서비스 검색 및 이동
2. 왼쪽 메뉴에서 **사용자** 클릭
3. **사용자 만들기** 버튼 클릭
4. 사용자 이름 입력 (예: `ses-email-sender`)
5. **프로그래밍 방식 액세스** 선택
6. **다음** 클릭

### 2.2 권한 부여

1. **기존 정책 직접 연결** 선택
2. 검색창에 `SES` 입력
3. **AmazonSESFullAccess** 선택 (또는 필요한 권한만 선택)
4. **다음** 클릭 → **사용자 만들기** 클릭

### 2.3 액세스 키 저장

⚠️ **중요**: 이 화면에서만 액세스 키를 확인할 수 있습니다!

1. **액세스 키 ID** 복사
2. **비밀 액세스 키** 복사 (표시 버튼 클릭)
3. 안전한 곳에 저장 (나중에 `.env` 파일에 사용)

---

## 3. SES 이메일 인증

### 3.1 SES 콘솔 접속

1. AWS 콘솔에서 **SES** (Simple Email Service) 검색 및 이동
2. 리전이 **서울 (ap-northeast-2)** 인지 확인

### 3.2 이메일 주소 인증 (샌드박스 환경)

**샌드박스 환경에서는 인증된 이메일 주소로만 전송 가능합니다.**

1. 왼쪽 메뉴에서 **Verified identities** 클릭
2. **Create identity** 버튼 클릭
3. **Email address** 선택
4. 발신용 이메일 주소 입력 (예: `noreply@yourcompany.com`)
5. **Create identity** 클릭
6. 입력한 이메일 주소로 인증 메일이 전송됨
7. 이메일을 확인하고 인증 링크 클릭

### 3.3 도메인 인증 (프로덕션 권장)

도메인 전체를 인증하면 해당 도메인의 모든 이메일 주소에서 전송 가능합니다.

1. **Create identity** → **Domain** 선택
2. 도메인 이름 입력 (예: `yourcompany.com`)
3. DNS 레코드 추가 안내를 따라 도메인의 DNS 설정에 레코드 추가
4. 인증 완료까지 몇 분 소요될 수 있음

---

## 4. 샌드박스 제한 해제 (프로덕션용)

샌드박스 환경에서는:
- ✅ 인증된 이메일 주소로만 전송 가능
- ✅ 24시간에 200개 이메일 전송 제한
- ✅ 초당 1개 이메일 전송 제한

프로덕션 환경으로 전환하려면:

1. SES 콘솔 → **Account dashboard** 이동
2. **Request production access** 클릭
3. 양식 작성:
   - **Mail Type**: Transactional (거래 관련 이메일)
   - **Website URL**: 회사 웹사이트 URL
   - **Use case description**: 멤버십 결제 확인 이메일 전송 목적 설명
   - **Compliance**: 스팸 정책 준수 확인
4. 제출 후 승인 대기 (보통 24-48시간 소요)

---

## 5. 환경 변수 설정

서버 폴더의 `.env` 파일을 생성하고 다음 정보를 입력:

```env
# AWS 리전 (서울)
AWS_REGION=ap-northeast-2

# IAM 사용자의 액세스 키
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY

# SES에서 인증한 발신 이메일 주소
FROM_EMAIL=noreply@yourcompany.com

# 회사명 (이메일 내용에 표시)
COMPANY_NAME=회사명

# 서버 포트
PORT=3001
```

⚠️ **보안 주의사항**:
- `.env` 파일은 절대 Git에 커밋하지 마세요
- 액세스 키는 안전하게 관리하세요
- 프로덕션에서는 IAM 역할 사용을 권장합니다

---

## 6. 테스트

### 6.1 서버 실행

```bash
cd server
npm install
npm run dev
```

### 6.2 API 테스트

**cURL 사용:**
```bash
curl -X POST http://localhost:3001/api/membership/payment-email \
  -H "Content-Type: application/json" \
  -d '{
    "customerEmail": "test@example.com",
    "customerName": "테스트 사용자",
    "membershipType": "프리미엄",
    "paymentAmount": 19900
  }'
```

**또는 Postman/Thunder Client 사용:**
- Method: POST
- URL: `http://localhost:3001/api/membership/payment-email`
- Headers: `Content-Type: application/json`
- Body:
```json
{
  "customerEmail": "your-verified-email@example.com",
  "customerName": "홍길동",
  "membershipType": "프리미엄",
  "paymentAmount": 19900
}
```

### 6.3 프론트엔드에서 테스트

1. 프론트엔드 서버 실행: `npm run dev`
2. 브라우저에서 `/membership` 페이지 접속
3. 정보 입력 후 결제하기 클릭
4. 입력한 이메일 주소로 확인 이메일 수신 확인

---

## 💡 추가 팁

### 비용 절감

- SES는 매우 저렴합니다 (월 62,000개까지 무료, 이후 $0.10 per 1,000개)
- CloudWatch를 통해 사용량 모니터링 가능

### 이메일 전송 실패 처리

- 실패한 이메일은 SNS를 통해 알림 받을 수 있음
- 재시도 로직 구현 권장

### 템플릿 관리

- SES Email Templates 기능을 사용하면 이메일 템플릿을 AWS에서 관리 가능
- 코드 수정 없이 템플릿 변경 가능

---

## ❓ 자주 묻는 질문

**Q: 샌드박스에서 인증되지 않은 이메일로 전송하면?**  
A: `Email address not verified` 오류가 발생합니다. 수신 이메일도 인증해야 합니다.

**Q: 프로덕션 승인은 얼마나 걸리나요?**  
A: 보통 24-48시간이지만, 경우에 따라 더 걸릴 수 있습니다.

**Q: 다른 리전을 사용할 수 있나요?**  
A: 가능하지만, SES는 리전별로 독립적입니다. 이메일 인증을 각 리전에서 다시 해야 합니다.

**Q: 비용이 얼마나 드나요?**  
A: 월 62,000개까지 무료, 이후 $0.10 per 1,000개입니다. 매우 저렴합니다.

---

## 📚 참고 자료

- [AWS SES 공식 문서](https://docs.aws.amazon.com/ses/)
- [AWS SES 가격](https://aws.amazon.com/ses/pricing/)
- [SES 제한 사항](https://docs.aws.amazon.com/ses/latest/dg/quotas.html)
